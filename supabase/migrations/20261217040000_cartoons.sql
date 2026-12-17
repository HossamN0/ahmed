-- الكرتون: حلقات لكل مسلسل + "أكمل المشاهدة"

-- قايمة الحلقات (الاسم والرقم) للكل
create table public.fun_episodes (
  item_id uuid not null references public.fun_items (id) on delete cascade,
  number int not null check (number > 0),
  title text not null,
  primary key (item_id, number)
);

-- مشاهد الحلقة نفسها: المجاني للكل والباقي للمشتركين
create table public.fun_episode_scenes (
  item_id uuid not null,
  number int not null,
  scenes text[] not null,
  primary key (item_id, number),
  foreign key (item_id, number) references public.fun_episodes (item_id, number) on delete cascade
);

alter table public.fun_episodes enable row level security;
alter table public.fun_episode_scenes enable row level security;
create policy "public read" on public.fun_episodes for select to anon, authenticated using (true);
create policy "free or subscriber" on public.fun_episode_scenes for select to anon, authenticated using (
  exists (select 1 from public.fun_items i where i.id = item_id and i.free)
  or (select public.is_subscriber())
);
revoke insert, update, delete, truncate on public.fun_episodes, public.fun_episode_scenes from anon, authenticated;

-- آخر مكان وقف عنده الطفل في كل مسلسل
create table public.watch_history (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id uuid not null references public.fun_items (id) on delete cascade,
  episode int not null check (episode > 0),
  scene int not null check (scene >= 0),
  total int not null check (total > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, item_id)
);
alter table public.watch_history enable row level security;
create policy "own history read" on public.watch_history for select to authenticated using (user_id = (select auth.uid()));
create policy "own history insert" on public.watch_history for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own history update" on public.watch_history for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own history delete" on public.watch_history for delete to authenticated using (user_id = (select auth.uid()));
revoke all on public.watch_history from anon;
revoke truncate on public.watch_history from authenticated;

-- نقل تقدّم الضيف: دلوقتي بينقل كمان "أكمل المشاهدة"
create or replace function public.claim_guest_progress(p_guest uuid)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  moved int;
begin
  if me is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'لازم تكون مسجّل بحساب حقيقي';
  end if;
  if p_guest = me or not exists (select 1 from auth.users u where u.id = p_guest and u.is_anonymous) then
    return 0;
  end if;

  insert into public.progress (user_id, lesson_key, activity, stars)
  select me, g.lesson_key, g.activity, g.stars from public.progress g where g.user_id = p_guest
  on conflict (user_id, lesson_key, activity)
  do update set stars = greatest(public.progress.stars, excluded.stars), updated_at = now();
  get diagnostics moved = row_count;

  insert into public.watch_history (user_id, item_id, episode, scene, total, updated_at)
  select me, g.item_id, g.episode, g.scene, g.total, g.updated_at from public.watch_history g where g.user_id = p_guest
  on conflict (user_id, item_id) do update
    set episode = excluded.episode, scene = excluded.scene, total = excluded.total, updated_at = excluded.updated_at
    where excluded.updated_at > public.watch_history.updated_at;

  delete from auth.users where id = p_guest;
  return moved;
end;
$$;
