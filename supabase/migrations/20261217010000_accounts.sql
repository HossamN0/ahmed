-- الحسابات: بيانات ولي الأمر + نقل تقدّم "الضيف" للحساب الحقيقي

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  parent_name text not null default '' check (char_length(parent_name) <= 80),
  phone text check (phone is null or phone ~ '^\+?[0-9]{8,15}$'),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
create policy "own profile read" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own profile update" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke insert, delete, truncate on public.profiles from anon, authenticated;
revoke all on public.profiles from anon;
-- ولي الأمر يقدر يعدّل الاسم والرقم بس
revoke update on public.profiles from authenticated;
grant update (parent_name, phone) on public.profiles to authenticated;

-- أول ما حساب حقيقي يتعمل (إيميل أو جوجل/آبل) بنعمل له بروفايل من البيانات اللي اتبعتت مع التسجيل
create function public.handle_new_account()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  ph text := nullif(regexp_replace(coalesce(meta ->> 'phone', ''), '[^0-9+]', '', 'g'), '');
begin
  if new.is_anonymous then
    return new;
  end if;
  insert into public.profiles (id, parent_name, phone)
  values (
    new.id,
    left(coalesce(meta ->> 'parent_name', meta ->> 'full_name', meta ->> 'name', ''), 80),
    case when ph ~ '^\+?[0-9]{8,15}$' then ph end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_account_created
  after insert on auth.users
  for each row execute function public.handle_new_account();

-- نقل تقدّم الضيف: بيشتغل بس لو المصدر لسه حساب ضيف، والمستخدم الحالي حساب حقيقي
create function public.claim_guest_progress(p_guest uuid)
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

  -- حساب الضيف خلص دوره
  delete from auth.users where id = p_guest;
  return moved;
end;
$$;

revoke execute on function public.claim_guest_progress(uuid) from public, anon;
grant execute on function public.claim_guest_progress(uuid) to authenticated;
revoke execute on function public.handle_new_account() from public, anon, authenticated;
