-- ملفات الأطفال: كل ولي أمر يضيف لحد ٣ أطفال، وكل طفل تقدّمه ونجومه وسجل نشاطه لوحده
-- الطفل اللي بيلعب دلوقتي بيتبعت مع كل طلب في هيدر x-child-id، والقاعدة بتتأكد إنه تبع الحساب

-- نوع الحساب (الحضانات هتيجي بعدين) والحد الأقصى للأطفال
alter table public.profiles
  add column account_type text not null default 'parent' check (account_type in ('parent', 'nursery')),
  add column child_limit int not null default 3 check (child_limit between 1 and 500);

create table public.children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 30),
  birth_year int not null check (birth_year between 2000 and 2100),
  avatar text not null default '🦁' check (char_length(avatar) between 1 and 8),
  color text not null default '#5EE0A0' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  daily_minutes int check (daily_minutes is null or daily_minutes between 5 and 600),
  created_at timestamptz not null default now()
);
create index on public.children (parent_id, created_at);

alter table public.children enable row level security;
create policy "own children read" on public.children for select to authenticated using (parent_id = (select auth.uid()));
create policy "own children update" on public.children for update to authenticated
  using (parent_id = (select auth.uid())) with check (parent_id = (select auth.uid()));
create policy "own children delete" on public.children for delete to authenticated using (parent_id = (select auth.uid()));
revoke all on public.children from anon;
revoke insert, update, truncate on public.children from authenticated;
grant update (name, birth_year, avatar, color, daily_minutes) on public.children to authenticated;

-- الطفل الحالي: من الهيدر، وبس لو تبع الحساب ده (غير كده null)
create function public.current_child()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  raw text := nullif(btrim(coalesce(current_setting('request.headers', true)::json ->> 'x-child-id', '')), '');
  cid uuid;
begin
  if raw is null or raw !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return null;
  end if;
  select c.id into cid from public.children c where c.id = raw::uuid and c.parent_id = (select auth.uid());
  return cid;
end;
$$;
grant execute on function public.current_child() to anon, authenticated;

-- ───────────── التقدّم لكل طفل ─────────────

alter table public.progress add column child_id uuid references public.children (id) on delete cascade;
alter table public.progress alter column child_id set default public.current_child();
alter table public.progress drop constraint progress_pkey;
alter table public.progress add constraint progress_key unique nulls not distinct (user_id, child_id, lesson_key, activity);

alter table public.watch_history add column child_id uuid references public.children (id) on delete cascade;
alter table public.watch_history alter column child_id set default public.current_child();
alter table public.watch_history drop constraint watch_history_pkey;
alter table public.watch_history add constraint watch_history_key unique nulls not distinct (user_id, child_id, item_id);

alter table public.game_plays add column child_id uuid references public.children (id) on delete cascade;
alter table public.game_plays alter column child_id set default public.current_child();
create index on public.game_plays (child_id, played_at desc);

-- كل طفل يشوف ويكتب تقدّمه هو بس
drop policy "own progress read" on public.progress;
drop policy "own progress insert" on public.progress;
drop policy "own progress update" on public.progress;
create policy "own progress read" on public.progress for select to authenticated
  using (user_id = (select auth.uid()) and child_id is not distinct from (select public.current_child()));
create policy "own progress insert" on public.progress for insert to authenticated
  with check (user_id = (select auth.uid()) and child_id is not distinct from (select public.current_child()));
create policy "own progress update" on public.progress for update to authenticated
  using (user_id = (select auth.uid()) and child_id is not distinct from (select public.current_child()))
  with check (user_id = (select auth.uid()) and child_id is not distinct from (select public.current_child()));

drop policy "own history read" on public.watch_history;
drop policy "own history insert" on public.watch_history;
drop policy "own history update" on public.watch_history;
drop policy "own history delete" on public.watch_history;
create policy "own history read" on public.watch_history for select to authenticated
  using (user_id = (select auth.uid()) and child_id is not distinct from (select public.current_child()));
create policy "own history insert" on public.watch_history for insert to authenticated
  with check (user_id = (select auth.uid()) and child_id is not distinct from (select public.current_child()));
create policy "own history update" on public.watch_history for update to authenticated
  using (user_id = (select auth.uid()) and child_id is not distinct from (select public.current_child()))
  with check (user_id = (select auth.uid()) and child_id is not distinct from (select public.current_child()));
create policy "own history delete" on public.watch_history for delete to authenticated
  using (user_id = (select auth.uid()) and child_id is not distinct from (select public.current_child()));

drop policy "own plays read" on public.game_plays;
create policy "own plays read" on public.game_plays for select to authenticated
  using (user_id = (select auth.uid()) and child_id is not distinct from (select public.current_child()));

-- حفظ النجوم (للطفل الحالي)
create or replace function public.save_progress(p_lesson_key text, p_activity text, p_stars int)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.progress (user_id, child_id, lesson_key, activity, stars)
  values ((select auth.uid()), public.current_child(), p_lesson_key, p_activity, p_stars)
  on conflict (user_id, child_id, lesson_key, activity)
  do update set stars = greatest(public.progress.stars, excluded.stars), updated_at = now();
$$;

create or replace function public.record_game_play(p_item uuid, p_stars int)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  kid uuid := public.current_child();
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
  if exists (select 1 from public.game_plays where user_id = me and child_id is not distinct from kid and played_at > now() - interval '3 seconds') then
    raise exception 'استنى شوية' using hint = 'too_fast';
  end if;

  insert into public.game_plays (user_id, child_id, item_id, stars) values (me, kid, p_item, p_stars);
  insert into public.progress (user_id, child_id, lesson_key, activity, stars)
  values (me, kid, 'fun:games:' || it.slug, 'play', p_stars)
  on conflict (user_id, child_id, lesson_key, activity)
  do update set stars = greatest(public.progress.stars, excluded.stars), updated_at = now();
end;
$$;

create or replace function public.today_challenge()
returns table (item_id uuid, slug text, title text, body text, goal int, reward text, stars int)
language sql
stable
security definer
set search_path = ''
as $$
  select c.item_id, i.slug, c.title, c.body, c.goal, c.reward,
    least(c.goal, coalesce((
      select sum(p.stars)::int from public.game_plays p
      where p.user_id = (select auth.uid()) and p.child_id is not distinct from public.current_child()
        and p.item_id = c.item_id
        and (p.played_at at time zone 'Africa/Cairo')::date = public.local_today()
    ), 0))
  from public.game_challenges c
  join public.fun_items i on i.id = c.item_id
  where c.weekday = extract(dow from public.local_today())::int or c.weekday is null
  order by c.weekday is null
  limit 1
$$;

-- نقل تقدّم الضيف للطفل الحالي (أو للحساب لحد ما أول طفل يتضاف)
create or replace function public.claim_guest_progress(p_guest uuid)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  kid uuid := public.current_child();
  moved int;
begin
  if me is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'لازم تكون مسجّل بحساب حقيقي';
  end if;
  if p_guest = me or not exists (select 1 from auth.users u where u.id = p_guest and u.is_anonymous) then
    return 0;
  end if;

  insert into public.progress (user_id, child_id, lesson_key, activity, stars)
  select me, kid, g.lesson_key, g.activity, g.stars from public.progress g where g.user_id = p_guest
  on conflict (user_id, child_id, lesson_key, activity)
  do update set stars = greatest(public.progress.stars, excluded.stars), updated_at = now();
  get diagnostics moved = row_count;

  insert into public.watch_history (user_id, child_id, item_id, episode, scene, total, updated_at)
  select me, kid, g.item_id, g.episode, g.scene, g.total, g.updated_at from public.watch_history g where g.user_id = p_guest
  on conflict (user_id, child_id, item_id) do update
    set episode = excluded.episode, scene = excluded.scene, total = excluded.total, updated_at = excluded.updated_at
    where excluded.updated_at > public.watch_history.updated_at;

  update public.game_plays set user_id = me, child_id = kid where user_id = p_guest;
  update public.activity_log set user_id = me, child_id = kid where user_id = p_guest;

  delete from auth.users where id = p_guest;
  return moved;
end;
$$;

-- ───────────── سجل النشاط: الطفل فتح إيه وقعد فيه قد إيه ─────────────

create table public.activity_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  child_id uuid references public.children (id) on delete cascade,
  day date not null default public.local_today(),
  kind text not null check (kind in ('lesson', 'story', 'vocab', 'concept', 'song', 'cartoon', 'game', 'activity')),
  ref text not null check (char_length(ref) between 1 and 200),
  title text not null default '' check (char_length(title) <= 120),
  image text check (image is null or char_length(image) <= 300),
  category text not null default '' check (char_length(category) <= 60),
  opens int not null default 0 check (opens >= 0),
  seconds int not null default 0 check (seconds between 0 and 86400),
  updated_at timestamptz not null default now(),
  constraint activity_log_key unique nulls not distinct (user_id, child_id, day, ref)
);
create index on public.activity_log (child_id, day desc);
alter table public.activity_log enable row level security;
-- القراءة والكتابة عن طريق الدوال بس
revoke all on public.activity_log from anon, authenticated;

-- تسجيل فتحة أو وقت (بيتبعت كل شوية من الصفحة)
create function public.track_activity(p_kind text, p_ref text, p_title text, p_category text, p_image text, p_seconds int, p_open boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  secs int := least(greatest(coalesce(p_seconds, 0), 0), 120);
begin
  if me is null then
    return;
  end if;
  insert into public.activity_log as a (user_id, child_id, kind, ref, title, category, image, opens, seconds)
  values (me, public.current_child(), p_kind, left(p_ref, 200), left(coalesce(p_title, ''), 120),
          left(coalesce(p_category, ''), 60), left(nullif(p_image, ''), 300), case when p_open then 1 else 0 end, secs)
  on conflict (user_id, child_id, day, ref) do update
    set opens = a.opens + case when p_open then 1 else 0 end,
        seconds = least(a.seconds + secs, 86400),
        title = case when excluded.title <> '' then excluded.title else a.title end,
        image = coalesce(excluded.image, a.image),
        updated_at = now();
end;
$$;
revoke execute on function public.track_activity(text, text, text, text, text, int, boolean) from public, anon;
grant execute on function public.track_activity(text, text, text, text, text, int, boolean) to authenticated;

-- ───────────── إدارة الأطفال ─────────────

-- إضافة طفل: لحد الحد المسموح، وأول طفل بياخد التقدّم اللي اتعمل قبل ما يتضاف
create function public.add_child(p_name text, p_age int, p_avatar text, p_color text)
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

  insert into public.children (parent_id, name, birth_year, avatar, color)
  values (me, btrim(p_name), extract(year from public.local_today())::int - p_age,
          coalesce(nullif(btrim(p_avatar), ''), '🦁'), coalesce(nullif(p_color, ''), '#5EE0A0'))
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
revoke execute on function public.add_child(text, int, text, text) from public, anon;
grant execute on function public.add_child(text, int, text, text) to authenticated;

-- ───────────── تقارير ولي الأمر ─────────────

-- ملخص كل الأطفال (لصفحة اختيار الطفل والرئيسية بتاعة ولي الأمر)
create function public.my_children()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'limit', coalesce((select child_limit from public.profiles where id = (select auth.uid())), 3),
    'children', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', c.id, 'name', c.name, 'avatar', c.avatar, 'color', c.color,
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
revoke execute on function public.my_children() from public, anon;
grant execute on function public.my_children() to authenticated;

-- تقرير طفل واحد: وقته، نجومه، بيحب إيه أكتر، وآخر حاجات عملها
create function public.child_report(p_child uuid, p_days int default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  c public.children;
  d int := least(greatest(coalesce(p_days, 30), 1), 365);
  since date := public.local_today() - (least(greatest(coalesce(p_days, 30), 1), 365) - 1);
begin
  select * into c from public.children where id = p_child and parent_id = (select auth.uid());
  if not found then
    raise exception 'الطفل ده مش في حسابك' using hint = 'not_found';
  end if;

  return (
    with a as (select * from public.activity_log where child_id = c.id and day >= since),
    p as (select * from public.progress where child_id = c.id),
    g as (select * from public.game_plays where child_id = c.id),
    kinds as (
      select kind, sum(seconds) as seconds, sum(opens) as opens, count(distinct ref) as items from a group by kind
    ),
    cats as (
      select a.category as slug, coalesce(cat.short_title, fs.title, a.category) as title,
             sum(a.seconds) as seconds, sum(a.opens) as opens
      from a
      left join public.categories cat on cat.slug = a.category
      left join public.fun_sections fs on fs.slug = a.category
      where a.category <> ''
      group by a.category, cat.short_title, fs.title
    ),
    favs as (
      select ref, kind, max(title) as title, max(image) as image, sum(opens) as opens, sum(seconds) as seconds
      from a group by ref, kind
      order by sum(opens) * 60 + sum(seconds) desc
      limit 8
    ),
    days as (
      select gs::date as day, coalesce((select sum(seconds) from a where a.day = gs::date), 0) as seconds
      from generate_series(public.local_today() - 13, public.local_today(), interval '1 day') gs
    ),
    stars_cat as (
      select cat.slug, cat.short_title as title, cat.orb_image as image,
             coalesce(sum(p.stars), 0) as stars, count(distinct p.lesson_key) as lessons
      from public.categories cat
      left join p on split_part(p.lesson_key, '/', 3) = cat.slug and p.lesson_key like '/learn/%'
      group by cat.slug, cat.short_title, cat.orb_image, cat.sort
      order by cat.sort
    )
    select jsonb_build_object(
      'child', jsonb_build_object('id', c.id, 'name', c.name, 'avatar', c.avatar, 'color', c.color,
                                  'age', extract(year from public.local_today())::int - c.birth_year,
                                  'daily_minutes', c.daily_minutes, 'created_at', c.created_at),
      'days', d,
      'totals', jsonb_build_object(
        'stars', coalesce((select sum(stars) from p), 0) + coalesce((select sum(stars) from g), 0),
        'lessons', (select count(distinct lesson_key) from p where lesson_key like '/learn/%'),
        'games', (select count(*) from g),
        'songs', (select count(distinct lesson_key) from p where lesson_key like 'fun:songs:%'),
        'cartoons', (select count(distinct lesson_key) from p where lesson_key like 'fun:cartoons:%'),
        'seconds', coalesce((select sum(seconds) from a), 0),
        'today_seconds', coalesce((select sum(seconds) from a where day = public.local_today()), 0),
        'active_days', (select count(distinct day) from a where seconds > 0 or opens > 0),
        'last_seen', (select max(updated_at) from public.activity_log where child_id = c.id)
      ),
      'kinds', coalesce((select jsonb_agg(to_jsonb(k) order by k.seconds desc) from kinds k), '[]'::jsonb),
      'categories', coalesce((select jsonb_agg(to_jsonb(x) order by x.seconds desc, x.opens desc) from cats x), '[]'::jsonb),
      'favorites', coalesce((select jsonb_agg(to_jsonb(f)) from favs f), '[]'::jsonb),
      'daily', (select jsonb_agg(jsonb_build_object('day', day, 'seconds', seconds) order by day) from days),
      'stars_by_category', coalesce((select jsonb_agg(to_jsonb(s)) from stars_cat s), '[]'::jsonb),
      'recent', coalesce((
        select jsonb_agg(jsonb_build_object('ref', ref, 'kind', kind, 'title', title, 'image', image, 'at', updated_at, 'seconds', seconds) order by updated_at desc)
        from (select * from public.activity_log where child_id = c.id order by updated_at desc limit 12) r
      ), '[]'::jsonb)
    )
  );
end;
$$;
revoke execute on function public.child_report(uuid, int) from public, anon;
grant execute on function public.child_report(uuid, int) to authenticated;
