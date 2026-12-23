-- عرض الحضانات: حساب حضانة فيه لحد ١٠ فصول و١٢٠ طالب، مهام للفصول، وتقارير للمدرسة كلها
alter table public.profiles add column org_name text not null default '' check (char_length(org_name) <= 80);

-- التسجيل: نوع الحساب بييجي من بيانات التسجيل
create or replace function public.handle_new_account()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  ph text := nullif(regexp_replace(coalesce(meta ->> 'phone', ''), '[^0-9+]', '', 'g'), '');
  nursery boolean := coalesce(meta ->> 'account_type', '') = 'nursery';
begin
  if new.is_anonymous then
    return new;
  end if;
  insert into public.profiles (id, parent_name, phone, account_type, child_limit, org_name)
  values (
    new.id,
    left(coalesce(meta ->> 'parent_name', meta ->> 'full_name', meta ->> 'name', ''), 80),
    case when ph ~ '^\+?[0-9]{8,15}$' then ph end,
    case when nursery then 'nursery' else 'parent' end,
    case when nursery then 120 else 3 end,
    case when nursery then left(btrim(coalesce(meta ->> 'org_name', '')), 80) else '' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- ───────────── الفصول ─────────────
create table public.classes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  age_label text not null default '' check (char_length(age_label) <= 30),
  teacher text not null default '' check (char_length(teacher) <= 40),
  icon text not null default '🌟' check (char_length(icon) <= 8),
  color text not null default '#FFC928' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default now()
);
create index classes_owner on public.classes (owner_id);
alter table public.classes enable row level security;
create policy "own classes read" on public.classes for select to authenticated using (owner_id = (select auth.uid()));
create policy "own classes update" on public.classes for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "own classes delete" on public.classes for delete to authenticated using (owner_id = (select auth.uid()));
revoke all on public.classes from anon, authenticated;
grant select, delete on public.classes to authenticated;
grant update (name, age_label, teacher, icon, color) on public.classes to authenticated;

create function public.add_class(p_name text, p_age_label text default '', p_teacher text default '', p_icon text default '🌟', p_color text default '#FFC928')
returns public.classes
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  r public.classes;
begin
  if not exists (select 1 from public.profiles where id = me and account_type = 'nursery') then
    raise exception 'الفصول لحسابات الحضانات بس' using hint = 'not_nursery';
  end if;
  perform 1 from public.profiles where id = me for update;
  if (select count(*) from public.classes where owner_id = me) >= 10 then
    raise exception 'وصلت للحد الأقصى (١٠ فصول)' using hint = 'class_limit';
  end if;
  insert into public.classes (owner_id, name, age_label, teacher, icon, color)
  values (me, btrim(p_name), btrim(coalesce(p_age_label, '')), btrim(coalesce(p_teacher, '')),
          coalesce(nullif(btrim(p_icon), ''), '🌟'), coalesce(nullif(p_color, ''), '#FFC928'))
  returning * into r;
  return r;
end;
$$;
revoke execute on function public.add_class(text, text, text, text, text) from public, anon;
grant execute on function public.add_class(text, text, text, text, text) to authenticated;

-- الطالب في فصل: لازم الفصل يكون تبع نفس الحساب
alter table public.children add column class_id uuid references public.classes (id) on delete set null;
create index children_class on public.children (class_id);

create function public.children_class_check()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.class_id is not null and not exists (select 1 from public.classes where id = new.class_id and owner_id = new.parent_id) then
    raise exception 'الفصل ده مش في حسابك' using hint = 'bad_class';
  end if;
  return new;
end;
$$;
create trigger children_class_check before insert or update of class_id on public.children
  for each row execute function public.children_class_check();
grant update (class_id) on public.children to authenticated;

-- إضافة طفل/طالب (بفصل اختياري)
drop function public.add_child(text, int, text, text);
create function public.add_child(p_name text, p_age int, p_avatar text default '🦁', p_color text default '#5EE0A0', p_class uuid default null)
returns public.children
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  lim int;
  cnt int;
  r public.children;
begin
  if me is null or coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, true) then
    raise exception 'لازم تكون مسجّل بحساب حقيقي' using hint = 'login_required';
  end if;
  select child_limit into lim from public.profiles where id = me;
  if lim is null then
    insert into public.profiles (id) values (me) on conflict do nothing;
    lim := 3;
  end if;
  perform 1 from public.profiles where id = me for update;
  select count(*) into cnt from public.children where parent_id = me;
  if cnt >= lim then
    raise exception 'وصلت للحد الأقصى (% أطفال)', lim using hint = 'child_limit';
  end if;
  if p_age is null or p_age not between 1 and 14 then
    raise exception 'العمر لازم يكون من ١ لـ ١٤ سنة' using hint = 'bad_age';
  end if;

  insert into public.children (parent_id, name, birth_year, avatar, color, class_id)
  values (me, btrim(p_name), extract(year from public.local_today())::int - p_age,
          coalesce(nullif(btrim(p_avatar), ''), '🦁'), coalesce(nullif(p_color, ''), '#5EE0A0'), p_class)
  returning * into r;

  if cnt = 0 then
    update public.progress set child_id = r.id where user_id = me and child_id is null;
    update public.watch_history set child_id = r.id where user_id = me and child_id is null;
    update public.game_plays set child_id = r.id where user_id = me and child_id is null;
    update public.activity_log set child_id = r.id where user_id = me and child_id is null;
  end if;
  return r;
end;
$$;
revoke execute on function public.add_child(text, int, text, text, uuid) from public, anon;
grant execute on function public.add_child(text, int, text, text, uuid) to authenticated;

-- ملخص الأطفال + نوع الحساب والفصول
create or replace function public.my_children()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with me as (select p.* from public.profiles p where p.id = (select auth.uid()))
  select jsonb_build_object(
    'limit', coalesce((select child_limit from me), 3),
    'type', coalesce((select account_type from me), 'parent'),
    'org_name', coalesce((select org_name from me), ''),
    'classes', coalesce((
      select jsonb_agg(jsonb_build_object('id', k.id, 'name', k.name, 'age_label', k.age_label, 'teacher', k.teacher,
                                          'icon', k.icon, 'color', k.color) order by k.created_at)
      from public.classes k where k.owner_id = (select auth.uid())
    ), '[]'::jsonb),
    'children', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', c.id, 'name', c.name, 'avatar', c.avatar, 'color', c.color, 'class_id', c.class_id,
        'age', extract(year from public.local_today())::int - c.birth_year,
        'daily_minutes', c.daily_minutes,
        'stars', coalesce((select sum(stars) from public.progress p where p.child_id = c.id), 0)
               + coalesce((select sum(stars) from public.game_plays g where g.child_id = c.id), 0),
        'today_seconds', coalesce((select sum(seconds) from public.activity_log a where a.child_id = c.id and a.day = public.local_today()), 0),
        'week_seconds', coalesce((select sum(seconds) from public.activity_log a where a.child_id = c.id and a.day > public.local_today() - 7), 0),
        'last_seen', (select max(updated_at) from public.activity_log a where a.child_id = c.id)
      ) order by c.created_at)
      from public.children c where c.parent_id = (select auth.uid())
    ), '[]'::jsonb)
  )
$$;

-- ───────────── المهام ─────────────
create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  class_id uuid references public.classes (id) on delete cascade,
  kind text not null check (char_length(kind) <= 20),
  ref text not null check (char_length(ref) between 1 and 300),
  link text not null check (link ~ '^/' and char_length(link) <= 300),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  image text not null default '' check (char_length(image) <= 500),
  note text not null default '' check (char_length(note) <= 200),
  starts date not null default public.local_today(),
  due date,
  created_at timestamptz not null default now()
);
create index assignments_owner on public.assignments (owner_id, created_at desc);
alter table public.assignments enable row level security;
create policy "own assignments read" on public.assignments for select to authenticated using (owner_id = (select auth.uid()));
create policy "own assignments delete" on public.assignments for delete to authenticated using (owner_id = (select auth.uid()));
revoke all on public.assignments from anon, authenticated;
grant select, delete on public.assignments to authenticated;

create function public.add_assignment(p_class uuid, p_kind text, p_ref text, p_link text, p_title text, p_image text default '', p_note text default '', p_due date default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  id uuid;
begin
  if not exists (select 1 from public.profiles where profiles.id = me and account_type = 'nursery') then
    raise exception 'المهام لحسابات الحضانات بس' using hint = 'not_nursery';
  end if;
  if p_class is not null and not exists (select 1 from public.classes where classes.id = p_class and owner_id = me) then
    raise exception 'الفصل ده مش في حسابك' using hint = 'bad_class';
  end if;
  if (select count(*) from public.assignments where owner_id = me) >= 300 then
    raise exception 'المهام كتير، امسح القديم الأول' using hint = 'assignment_limit';
  end if;
  if p_due is not null and p_due < public.local_today() then
    raise exception 'آخر ميعاد لازم يكون النهارده أو بعده' using hint = 'bad_due';
  end if;
  insert into public.assignments (owner_id, class_id, kind, ref, link, title, image, note, due)
  values (me, p_class, p_kind, p_ref, p_link, btrim(p_title), coalesce(p_image, ''), btrim(coalesce(p_note, '')), p_due)
  returning assignments.id into id;
  return id;
end;
$$;
revoke execute on function public.add_assignment(uuid, text, text, text, text, text, text, date) from public, anon;
grant execute on function public.add_assignment(uuid, text, text, text, text, text, text, date) to authenticated;

-- المهام مع مين خلّصها (اللي فتح النشاط من يوم ما المهمة اتعملت)
create function public.my_assignments()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(x order by x ->> 'created_at' desc), '[]'::jsonb)
  from (
    select jsonb_build_object(
      'id', s.id, 'class_id', s.class_id, 'kind', s.kind, 'ref', s.ref, 'link', s.link, 'title', s.title,
      'image', s.image, 'note', s.note, 'starts', s.starts, 'due', s.due, 'created_at', s.created_at,
      'students', (select count(*) from public.children c where c.parent_id = s.owner_id and (s.class_id is null or c.class_id = s.class_id)),
      'done', coalesce((
        select jsonb_agg(distinct c.id)
        from public.children c
        join public.activity_log a on a.child_id = c.id and a.day >= s.starts and (a.ref = s.ref or a.ref like s.ref || '/%')
        where c.parent_id = s.owner_id and (s.class_id is null or c.class_id = s.class_id)
      ), '[]'::jsonb)
    ) as x
    from public.assignments s
    where s.owner_id = (select auth.uid())
  ) t
$$;
revoke execute on function public.my_assignments() from public, anon;
grant execute on function public.my_assignments() to authenticated;

-- ───────────── تقرير المدرسة ─────────────
create function public.school_report(p_days int default 30, p_class uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  d int := least(greatest(coalesce(p_days, 30), 1), 365);
  since date := public.local_today() - (least(greatest(coalesce(p_days, 30), 1), 365) - 1);
begin
  if not exists (select 1 from public.profiles where id = me and account_type = 'nursery') then
    raise exception 'التقرير ده لحسابات الحضانات بس' using hint = 'not_nursery';
  end if;
  return (
    with kids as (select * from public.children where parent_id = me and (p_class is null or class_id = p_class)),
    a as (select a.* from public.activity_log a join kids k on k.id = a.child_id where a.day >= since),
    p as (select p.* from public.progress p join kids k on k.id = p.child_id where p.updated_at >= since),
    asg as (
      select s.*, (select count(*) from kids c where s.class_id is null or c.class_id = s.class_id) as target,
             (select count(distinct c.id) from kids c join public.activity_log l on l.child_id = c.id
               and l.day >= s.starts and (l.ref = s.ref or l.ref like s.ref || '/%')
              where s.class_id is null or c.class_id = s.class_id) as done
      from public.assignments s
      where s.owner_id = me and s.starts >= since and (p_class is null or s.class_id is null or s.class_id = p_class)
    ),
    weeks as (
      select w as wk, (public.local_today() - (w * 7 + 6)) as from_day, (public.local_today() - w * 7) as to_day
      from generate_series(7, 0, -1) w
    )
    select jsonb_build_object(
      'days', d,
      'totals', jsonb_build_object(
        'classes', (select count(*) from public.classes where owner_id = me and (p_class is null or id = p_class)),
        'students', (select count(*) from kids),
        'active', (select count(distinct child_id) from a),
        'active_week', (select count(distinct l.child_id) from public.activity_log l join kids k on k.id = l.child_id where l.day > public.local_today() - 7),
        'seconds', coalesce((select sum(seconds) from a), 0),
        'opens', coalesce((select sum(opens) from a), 0),
        'stars', coalesce((select sum(stars) from p), 0),
        'accuracy', (select round(avg(least(stars, 3)) * 100 / 3) from p),
        'assignments', (select count(*) from asg),
        'completion', (select case when sum(target) > 0 then round(sum(done) * 100.0 / sum(target)) end from asg)
      ),
      'weekly', (
        select jsonb_agg(jsonb_build_object('from', w.from_day, 'to', w.to_day,
          'active', (select count(distinct l.child_id) from public.activity_log l join kids k on k.id = l.child_id where l.day between w.from_day and w.to_day),
          'seconds', coalesce((select sum(l.seconds) from public.activity_log l join kids k on k.id = l.child_id where l.day between w.from_day and w.to_day), 0)
        ) order by w.wk desc)
        from weeks w
      ),
      'classes', coalesce((
        select jsonb_agg(jsonb_build_object('id', k.id, 'name', k.name, 'icon', k.icon, 'color', k.color, 'teacher', k.teacher,
          'students', (select count(*) from kids c where c.class_id = k.id),
          'active', (select count(distinct a.child_id) from a join kids c on c.id = a.child_id where c.class_id = k.id),
          'seconds', coalesce((select sum(a.seconds) from a join kids c on c.id = a.child_id where c.class_id = k.id), 0),
          'stars', coalesce((select sum(p.stars) from p join kids c on c.id = p.child_id where c.class_id = k.id), 0)
        ) order by k.created_at)
        from public.classes k where k.owner_id = me and (p_class is null or k.id = p_class)
      ), '[]'::jsonb),
      'kinds', coalesce((select jsonb_agg(jsonb_build_object('kind', kind, 'seconds', s, 'opens', o) order by s desc)
                         from (select kind, sum(seconds) s, sum(opens) o from a group by kind) x), '[]'::jsonb),
      'top', coalesce((select jsonb_agg(x order by (x ->> 'students')::int desc, (x ->> 'opens')::int desc) from (
          select jsonb_build_object('ref', ref, 'kind', max(kind), 'title', max(title), 'image', max(image),
                                    'students', count(distinct child_id), 'opens', sum(opens), 'seconds', sum(seconds)) x
          from a group by ref order by count(distinct child_id) desc, sum(opens) desc limit 8) t), '[]'::jsonb),
      'assignments', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'title', title, 'kind', kind, 'image', image,
                                 'class_id', class_id, 'target', target, 'done', done, 'due', due) order by created_at desc) from asg), '[]'::jsonb),
      'students', coalesce((
        select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'avatar', c.avatar, 'color', c.color, 'class_id', c.class_id,
          'seconds', coalesce((select sum(seconds) from a where a.child_id = c.id), 0),
          'opens', coalesce((select sum(opens) from a where a.child_id = c.id), 0),
          'stars', coalesce((select sum(stars) from p where p.child_id = c.id), 0),
          'accuracy', (select round(avg(least(stars, 3)) * 100 / 3) from p where p.child_id = c.id),
          'favorite', (select kind from a where a.child_id = c.id group by kind order by sum(seconds) desc, sum(opens) desc limit 1),
          'last_seen', (select max(updated_at) from public.activity_log l where l.child_id = c.id)
        ) order by c.name)
        from kids c
      ), '[]'::jsonb)
    )
  );
end;
$$;
revoke execute on function public.school_report(int, uuid) from public, anon;
grant execute on function public.school_report(int, uuid) to authenticated;
