-- الألعاب: إعدادات كل لعبة + سجل اللعب + تحدي اليوم

-- إعدادات اللعبة (نوعها وكروتها وصورها ومراحلها): المجاني للكل والباقي للمشتركين
create table public.fun_games (
  item_id uuid primary key references public.fun_items (id) on delete cascade,
  kind text not null check (kind in ('memory', 'puzzle', 'stars', 'race', 'coloring', 'maze')),
  config jsonb not null default '{}'
);
alter table public.fun_games enable row level security;
create policy "free or subscriber" on public.fun_games for select to anon, authenticated using (
  exists (select 1 from public.fun_items i where i.id = item_id and i.free)
  or (select public.is_subscriber())
);
revoke insert, update, delete, truncate on public.fun_games from anon, authenticated;

-- تحدي اليوم: واحد لكل يوم في الأسبوع (0 = الأحد)، والـ null هو التحدي الافتراضي
create table public.game_challenges (
  id uuid primary key default gen_random_uuid(),
  weekday int unique check (weekday between 0 and 6),
  item_id uuid not null references public.fun_items (id) on delete cascade,
  title text not null,
  body text not null,
  goal int not null check (goal between 1 and 30),
  reward text not null default '🎁'
);
create unique index game_challenges_one_default on public.game_challenges ((weekday is null)) where weekday is null;
alter table public.game_challenges enable row level security;
create policy "public read" on public.game_challenges for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.game_challenges from anon, authenticated;

-- كل مرة الطفل بيخلّص لعبة (بيتسجّل من الدالة تحت بس)
create table public.game_plays (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id uuid not null references public.fun_items (id) on delete cascade,
  stars int not null check (stars between 1 and 3),
  played_at timestamptz not null default now()
);
create index on public.game_plays (user_id, played_at desc);
alter table public.game_plays enable row level security;
create policy "own plays read" on public.game_plays for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.game_plays from anon;
revoke insert, update, delete, truncate on public.game_plays from authenticated;

-- اليوم بتوقيت مصر
create function public.local_today()
returns date
language sql
stable
set search_path = ''
as $$ select (now() at time zone 'Africa/Cairo')::date $$;

-- تسجيل لعبة خلصت: بيتأكد إن الطفل يقدر يلعبها، وبيحدّث نجومه
create function public.record_game_play(p_item uuid, p_stars int)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  it public.fun_items;
begin
  if me is null then
    raise exception 'مفيش حساب' using hint = 'login_required';
  end if;
  select * into it from public.fun_items where id = p_item and section = 'games';
  if not found then
    raise exception 'اللعبة مش موجودة' using hint = 'unknown_game';
  end if;
  if not it.free and not public.is_subscriber() then
    raise exception 'اللعبة دي للمشتركين' using hint = 'subscribers_only';
  end if;
  p_stars := least(greatest(coalesce(p_stars, 1), 1), 3);
  -- منع التسجيل المتكرر السريع (أقل من ٣ ثواني بين كل لعبة والتانية)
  if exists (select 1 from public.game_plays where user_id = me and played_at > now() - interval '3 seconds') then
    raise exception 'استنى شوية' using hint = 'too_fast';
  end if;

  insert into public.game_plays (user_id, item_id, stars) values (me, p_item, p_stars);
  insert into public.progress (user_id, lesson_key, activity, stars)
  values (me, 'fun:games:' || it.slug, 'play', p_stars)
  on conflict (user_id, lesson_key, activity)
  do update set stars = greatest(public.progress.stars, excluded.stars), updated_at = now();
end;
$$;
revoke execute on function public.record_game_play(uuid, int) from public, anon;
grant execute on function public.record_game_play(uuid, int) to authenticated;

-- تحدي النهارده + النجوم اللي الطفل جمعها فيه النهارده
create function public.today_challenge()
returns table (item_id uuid, slug text, title text, body text, goal int, reward text, stars int)
language sql
stable
security definer
set search_path = ''
as $$
  select c.item_id, i.slug, c.title, c.body, c.goal, c.reward,
    least(c.goal, coalesce((
      select sum(p.stars)::int from public.game_plays p
      where p.user_id = (select auth.uid()) and p.item_id = c.item_id
        and (p.played_at at time zone 'Africa/Cairo')::date = public.local_today()
    ), 0))
  from public.game_challenges c
  join public.fun_items i on i.id = c.item_id
  where c.weekday = extract(dow from public.local_today())::int or c.weekday is null
  order by c.weekday is null
  limit 1
$$;
grant execute on function public.today_challenge() to anon, authenticated;

-- نقل تقدّم الضيف: دلوقتي بينقل كمان سجل الألعاب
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

  update public.game_plays set user_id = me where user_id = p_guest;

  delete from auth.users where id = p_guest;
  return moved;
end;
$$;
