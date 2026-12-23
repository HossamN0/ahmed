-- لوحة التحكم: الأطفال والحضانات ورسايل الدعم وأوراق العمل
-- (كل الدوال للأدمن بس عن طريق admin_guard، وبتتسجّل في admin_log)

-- أرقام سريعة للرئيسية
create function public.admin_family_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.admin_guard();
  return jsonb_build_object(
    'children', (select count(*) from public.children c join public.profiles p on p.id = c.parent_id where p.account_type = 'parent'),
    'nurseries', (select count(*) from public.profiles where account_type = 'nursery'),
    'students', (select count(*) from public.children c join public.profiles p on p.id = c.parent_id where p.account_type = 'nursery'),
    'classes', (select count(*) from public.classes),
    'active_children_week', (select count(distinct child_id) from public.activity_log where day > public.local_today() - 7 and child_id is not null),
    'tickets_open', (select count(*) from public.support_tickets where status = 'open'),
    'tickets_week', (select count(*) from public.support_tickets where created_at > now() - interval '7 days'),
    'worksheets', (select count(*) from public.worksheets),
    'prints_week', (select coalesce(sum(opens), 0) from public.activity_log where kind = 'worksheet' and day > public.local_today() - 7),
    'top_worksheets', coalesce((select jsonb_agg(x) from (
      select title, sum(opens) as prints from public.activity_log where kind = 'worksheet' and day > public.local_today() - 30
      group by title order by sum(opens) desc limit 5) x), '[]'::jsonb)
  );
end;
$$;

-- قايمة الحسابات: زوّدنا نوع الحساب (ولي أمر / حضانة) وعدد الأطفال
drop function public.admin_parents(text, text, int, int);
create function public.admin_parents(p_q text default '', p_status text default 'all', p_limit int default 50, p_offset int default 0, p_type text default 'all')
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
           coalesce(p.account_type, 'parent') as account_type, coalesce(p.org_name, '') as org_name,
           public.sub_state(s) as state, s.plan, s.current_period_end,
           exists (select 1 from public.admins a where a.user_id = u.id) as is_admin
    from auth.users u
    left join public.profiles p on p.id = u.id
    left join public.subscriptions s on s.user_id = u.id
    where not u.is_anonymous
      and (lower(coalesce(u.email, '')) like q or lower(coalesce(p.parent_name, '')) like q
           or lower(coalesce(p.org_name, '')) like q or coalesce(p.phone, '') like q)
  ), typed as (
    select * from base where p_type = 'all' or account_type = p_type
  ), filtered as (
    select * from typed where p_status = 'all' or state = p_status
  )
  select jsonb_build_object(
    'total', (select count(*) from filtered),
    'counts', (select jsonb_object_agg(state, n) from (select state, count(*) n from typed group by state) c),
    'types', (select jsonb_object_agg(account_type, n) from (select account_type, count(*) n from base group by account_type) t),
    'rows', coalesce((
      select jsonb_agg(r order by r.created_at desc) from (
        select f.*, (select coalesce(sum(stars), 0) from public.progress pr where pr.user_id = f.id) as stars,
               (select count(*) from public.children c where c.parent_id = f.id) as kids
        from filtered f order by f.created_at desc
        limit least(greatest(p_limit, 1), 200) offset greatest(p_offset, 0)
      ) r
    ), '[]'::jsonb)
  ) into res;
  return res;
end;
$$;

-- تفاصيل حساب: زوّدنا نوعه وحدّه، الأطفال/الطلاب بإحصائياتهم، الفصول، ورسايل الدعم
create or replace function public.admin_parent(p_id uuid)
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
    'account', jsonb_build_object('type', coalesce(p.account_type, 'parent'), 'limit', coalesce(p.child_limit, 3), 'org_name', coalesce(p.org_name, '')),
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
    ) r), '[]'::jsonb),
    'children', coalesce((select jsonb_agg(c order by c ->> 'created_at') from (
      select jsonb_build_object(
        'id', k.id, 'name', k.name, 'avatar', k.avatar, 'color', k.color, 'created_at', k.created_at,
        'age', extract(year from public.local_today())::int - k.birth_year, 'daily_minutes', k.daily_minutes,
        'class_id', k.class_id,
        'stars', coalesce((select sum(stars) from public.progress x where x.child_id = k.id), 0)
               + coalesce((select sum(stars) from public.game_plays x where x.child_id = k.id), 0),
        'week_seconds', coalesce((select sum(seconds) from public.activity_log a where a.child_id = k.id and a.day > public.local_today() - 7), 0),
        'total_seconds', coalesce((select sum(seconds) from public.activity_log a where a.child_id = k.id), 0),
        'favorite', (select kind from public.activity_log a where a.child_id = k.id group by kind order by sum(seconds) desc, sum(opens) desc limit 1),
        'last_seen', (select max(updated_at) from public.activity_log a where a.child_id = k.id)
      ) as c
      from public.children k where k.parent_id = u.id
    ) z), '[]'::jsonb),
    'classes', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'name', k.name, 'icon', k.icon, 'color', k.color, 'teacher', k.teacher,
        'students', (select count(*) from public.children c where c.class_id = k.id)) order by k.created_at)
      from public.classes k where k.owner_id = u.id), '[]'::jsonb),
    'assignments', (select count(*) from public.assignments a where a.owner_id = u.id),
    'tickets', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'topic', t.topic, 'status', t.status, 'created_at', t.created_at) order by t.created_at desc)
      from public.support_tickets t where t.user_id = u.id), '[]'::jsonb)
  ) into res
  from auth.users u
  left join public.profiles p on p.id = u.id
  left join public.subscriptions s on s.user_id = u.id
  where u.id = p_id and not u.is_anonymous;
  return res;
end;
$$;

-- تغيير نوع الحساب وحدّه (مثلاً حضانة كبيرة محتاجة ٢٠٠ طالب)
create function public.admin_set_account(p_id uuid, p_type text, p_limit int, p_org text default '')
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  n int;
  top int := 10;
begin
  perform public.admin_guard();
  if p_type not in ('parent', 'nursery') then
    raise exception 'نوع الحساب لازم يكون ولي أمر أو حضانة';
  end if;
  if p_type = 'nursery' then
    top := 500;
  end if;
  if p_limit is null or p_limit < 1 or p_limit > top then
    raise exception 'الحد لازم يكون من ١ لـ %', top;
  end if;
  select count(*) into n from public.children where parent_id = p_id;
  if n > p_limit then
    raise exception 'الحساب فيه % طفل، مينفعش الحد يبقى أقل من كده', n;
  end if;
  if p_type = 'parent' and exists (select 1 from public.classes where owner_id = p_id) then
    raise exception 'الحساب ده فيه فصول — امسحها الأول قبل ما تحوّله لولي أمر';
  end if;
  insert into public.profiles (id, account_type, child_limit, org_name)
  values (p_id, p_type, p_limit, case when p_type = 'nursery' then left(btrim(coalesce(p_org, '')), 80) else '' end)
  on conflict (id) do update set account_type = excluded.account_type, child_limit = excluded.child_limit, org_name = excluded.org_name;
  perform public.admin_log_action('profiles', 'update', p_id::text);
end;
$$;

-- تعديل اسم طفل أو مسحه (لو ولي الأمر طلب من الدعم)
create function public.admin_update_child(p_id uuid, p_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.admin_guard();
  update public.children set name = btrim(p_name) where id = p_id;
  if not found then raise exception 'الطفل ده مش موجود'; end if;
  perform public.admin_log_action('children', 'update', p_id::text);
end;
$$;

create function public.admin_delete_child(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.admin_guard();
  delete from public.children where id = p_id;
  if not found then raise exception 'الطفل ده مش موجود'; end if;
  perform public.admin_log_action('children', 'delete', p_id::text);
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['admin_family_stats()', 'admin_parents(text,text,int,int,text)', 'admin_set_account(uuid,text,int,text)',
    'admin_update_child(uuid,text)', 'admin_delete_child(uuid)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- رسايل الدعم: وقت آخر تعديل بيتحدّث لوحده
create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger support_tickets_touch before update on public.support_tickets for each row execute function public.touch_updated_at();

-- الأرقام الناقصة بقت نص ("١ ٢ _ ٤") علشان تتعدّل بسهولة من لوحة التحكم
update public.worksheet_content c
set data = jsonb_set(c.data, '{rows}', (
  select jsonb_agg(to_jsonb((select string_agg(coalesce(v #>> '{}', '_'), ' ' order by o) from jsonb_array_elements(r) with ordinality e(v, o))))
  from jsonb_array_elements(c.data -> 'rows') r
))
from public.worksheets w
where w.id = c.worksheet_id and w.kind = 'sequence' and jsonb_typeof(c.data -> 'rows' -> 0) = 'array';
