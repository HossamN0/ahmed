-- لوحة التحكم: مين أدمن + أرقام اللوحة الرئيسية
-- أول أدمن بيتضاف يدوي من SQL (شوف README)

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
create policy "self read" on public.admins for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.admins from anon;
revoke insert, update, delete, truncate on public.admins from authenticated;

-- هل المستخدم الحالي أدمن؟ (حساب حقيقي بس، مش ضيف)
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, true) = false
     and exists (select 1 from public.admins a where a.user_id = (select auth.uid()));
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- أرقام اللوحة الرئيسية (للأدمن بس)
create function public.admin_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'للأدمن بس' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'parents', (select count(*) from auth.users where not is_anonymous),
    'parents_week', (select count(*) from auth.users where not is_anonymous and created_at > now() - interval '7 days'),
    'guests', (select count(*) from auth.users where is_anonymous),
    'subscribers', (select count(*) from public.subscriptions where status = 'active' and current_period_end > now()),
    'trials', (select count(*) from public.subscriptions where status = 'trialing' and current_period_end > now()),
    'canceling', (select count(*) from public.subscriptions where status in ('active', 'trialing') and current_period_end > now() and cancel_at_period_end),
    'active_kids_week', (select count(distinct user_id) from public.progress where updated_at > now() - interval '7 days'),
    'stars_week', (select coalesce(sum(stars), 0) from public.progress where updated_at > now() - interval '7 days'),
    'content', jsonb_build_object(
      'categories', (select count(*) from public.categories),
      'topics', (select count(*) from public.topics),
      'stories', (select count(*) from public.stories),
      'activities', (select count(*) from public.topic_activities),
      'words', (select count(*) from public.topic_words),
      'items', (select count(*) from public.topic_items),
      'songs', (select count(*) from public.fun_items where section = 'songs'),
      'cartoons', (select count(*) from public.fun_items where section = 'cartoons'),
      'games', (select count(*) from public.fun_items where section = 'games')
    ),
    'signups', (
      select coalesce(jsonb_agg(jsonb_build_object('day', d::date, 'n', (
        select count(*) from auth.users u where not u.is_anonymous and u.created_at::date = d::date
      )) order by d), '[]'::jsonb)
      from generate_series(current_date - 13, current_date, interval '1 day') d
    ),
    'recent_parents', (
      select coalesce(jsonb_agg(r order by r.created_at desc), '[]'::jsonb) from (
        select u.email, p.parent_name as name, u.created_at,
               (select s.status from public.subscriptions s where s.user_id = u.id and s.current_period_end > now()) as status
        from auth.users u left join public.profiles p on p.id = u.id
        where not u.is_anonymous
        order by u.created_at desc
        limit 6
      ) r
    )
  );
end;
$$;
revoke execute on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;
