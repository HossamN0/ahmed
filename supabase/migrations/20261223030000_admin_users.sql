-- لوحة التحكم: أولياء الأمور والاشتراكات (كل الدوال للأدمن بس، وبتسجّل في admin_log)

create function public.admin_guard()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'للأدمن بس' using errcode = '42501';
  end if;
end;
$$;
revoke execute on function public.admin_guard() from public, anon;

create function public.admin_log_action(p_table text, p_action text, p_key text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.admin_log (admin_id, admin_email, table_name, action, row_key)
  values ((select auth.uid()), (select email from auth.users where id = (select auth.uid())), p_table, p_action, p_key);
$$;
revoke execute on function public.admin_log_action(text, text, text) from public, anon, authenticated;

-- حالة الاشتراك زي ما الموقع شايفها
create function public.sub_state(s public.subscriptions)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when s.user_id is null then 'none'
    when s.current_period_end <= now() or s.status = 'expired' then 'expired'
    when s.cancel_at_period_end or s.status = 'canceled' then 'canceling'
    else s.status
  end;
$$;

-- قايمة أولياء الأمور: بحث بالإيميل/الاسم/الموبايل + فلتر بالحالة + صفحات
create function public.admin_parents(p_q text default '', p_status text default 'all', p_limit int default 50, p_offset int default 0)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  q text := '%' || lower(coalesce(trim(p_q), '')) || '%';
  res jsonb;
begin
  perform public.admin_guard();
  with base as (
    select u.id, u.email, u.created_at, u.last_sign_in_at, p.parent_name, p.phone,
           public.sub_state(s) as state, s.plan, s.current_period_end,
           exists (select 1 from public.admins a where a.user_id = u.id) as is_admin
    from auth.users u
    left join public.profiles p on p.id = u.id
    left join public.subscriptions s on s.user_id = u.id
    where not u.is_anonymous
      and (lower(coalesce(u.email, '')) like q or lower(coalesce(p.parent_name, '')) like q or coalesce(p.phone, '') like q)
  ), filtered as (
    select * from base where p_status = 'all' or state = p_status
  )
  select jsonb_build_object(
    'total', (select count(*) from filtered),
    'counts', (select jsonb_object_agg(state, n) from (select state, count(*) n from base group by state) c),
    'rows', coalesce((
      select jsonb_agg(r order by r.created_at desc) from (
        select f.*, (select coalesce(sum(stars), 0) from public.progress pr where pr.user_id = f.id) as stars
        from filtered f order by f.created_at desc
        limit least(greatest(p_limit, 1), 200) offset greatest(p_offset, 0)
      ) r
    ), '[]'::jsonb)
  ) into res;
  return res;
end;
$$;

-- تفاصيل ولي أمر واحد
create function public.admin_parent(p_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  res jsonb;
begin
  perform public.admin_guard();
  select jsonb_build_object(
    'id', u.id, 'email', u.email, 'created_at', u.created_at, 'last_sign_in_at', u.last_sign_in_at,
    'confirmed', u.email_confirmed_at is not null,
    'providers', coalesce(u.raw_app_meta_data -> 'providers', '[]'::jsonb),
    'name', p.parent_name, 'phone', p.phone,
    'is_admin', exists (select 1 from public.admins a where a.user_id = u.id),
    'subscription', case when s.user_id is null then null else jsonb_build_object(
      'status', s.status, 'state', public.sub_state(s), 'plan', s.plan, 'period_end', s.current_period_end,
      'cancel', s.cancel_at_period_end, 'created_at', s.created_at) end,
    'trial', (select jsonb_build_object('plan', t.plan, 'started_at', t.started_at) from public.trial_claims t where t.user_id = u.id),
    'stats', jsonb_build_object(
      'stars', (select coalesce(sum(stars), 0) from public.progress where user_id = u.id),
      'lessons', (select count(distinct lesson_key) from public.progress where user_id = u.id and lesson_key like '/learn/%'),
      'games', (select count(*) from public.game_plays where user_id = u.id),
      'cartoons', (select count(*) from public.watch_history where user_id = u.id),
      'last_activity', (select max(updated_at) from public.progress where user_id = u.id)
    ),
    'recent', coalesce((select jsonb_agg(r) from (
      select lesson_key, activity, stars, updated_at from public.progress where user_id = u.id order by updated_at desc limit 10
    ) r), '[]'::jsonb)
  ) into res
  from auth.users u
  left join public.profiles p on p.id = u.id
  left join public.subscriptions s on s.user_id = u.id
  where u.id = p_id and not u.is_anonymous;
  return res;
end;
$$;

-- تعديل بيانات ولي الأمر
create function public.admin_update_parent(p_id uuid, p_name text, p_phone text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.admin_guard();
  insert into public.profiles (id, parent_name, phone)
  values (p_id, coalesce(trim(p_name), ''), nullif(trim(p_phone), ''))
  on conflict (id) do update set parent_name = excluded.parent_name, phone = excluded.phone;
  perform public.admin_log_action('profiles', 'update', p_id::text);
end;
$$;

-- تظبيط الاشتراك يدوي (هدية، تمديد، إنهاء) — لحد ما الدفع الأونلاين يشتغل
create function public.admin_set_subscription(p_id uuid, p_plan text, p_status text, p_end timestamptz)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.admin_guard();
  if not exists (select 1 from auth.users where id = p_id and not is_anonymous) then
    raise exception 'الحساب مش موجود' using errcode = 'P0002';
  end if;
  if p_status not in ('trialing', 'active', 'canceled', 'expired') then
    raise exception 'حالة مش مسموحة' using errcode = '22023';
  end if;
  insert into public.subscriptions (user_id, status, current_period_end, plan, cancel_at_period_end)
  values (p_id, p_status, p_end, p_plan, false)
  on conflict (user_id) do update
    set status = excluded.status, current_period_end = excluded.current_period_end,
        plan = excluded.plan, cancel_at_period_end = false;
  perform public.admin_log_action('subscriptions', 'update', p_id::text);
end;
$$;

-- مسح حساب ولي أمر (مش أدمن، ومش نفسك)
create function public.admin_delete_parent(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.admin_guard();
  if p_id = (select auth.uid()) or exists (select 1 from public.admins where user_id = p_id) then
    raise exception 'مينفعش تمسح حساب أدمن من هنا' using errcode = '42501';
  end if;
  delete from auth.users where id = p_id and not is_anonymous;
  if not found then
    raise exception 'الحساب مش موجود' using errcode = 'P0002';
  end if;
  perform public.admin_log_action('auth.users', 'delete', p_id::text);
end;
$$;

-- سجل التعديلات بأسماء
create function public.admin_recent_log(p_limit int default 100)
returns setof public.admin_log
language sql
stable
security definer
set search_path = ''
as $$
  select * from public.admin_log where public.is_admin() order by at desc limit least(p_limit, 500);
$$;

do $$
declare f text;
begin
  foreach f in array array['admin_parents(text,text,int,int)', 'admin_parent(uuid)', 'admin_update_parent(uuid,text,text)',
    'admin_set_subscription(uuid,text,text,timestamptz)', 'admin_delete_parent(uuid)', 'admin_recent_log(int)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
