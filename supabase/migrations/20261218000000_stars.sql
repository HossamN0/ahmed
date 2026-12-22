-- صفحة "نجومي": مستويات الطفل + الأوسمة + ملخص تقدّمه

-- المستويات: كل ما النجوم تزيد الطفل يطلع مستوى
create table public.levels (
  rank int primary key,
  title text not null,
  icon text not null,
  min_stars int not null unique check (min_stars >= 0)
);

-- الأوسمة: بتتفتح لما الطفل يوصل للهدف
create table public.badges (
  slug text primary key,
  title text not null,
  description text not null,
  icon text not null,
  -- stars = مجموع النجوم، lessons = دروس خلّصها، games = مرات لعب، cartoons = حلقات اتفرج عليها، category = دروس في قسم معيّن
  kind text not null check (kind in ('stars', 'lessons', 'games', 'cartoons', 'category')),
  category_slug text references public.categories (slug) on delete cascade,
  goal int not null check (goal > 0),
  sort int not null default 0,
  check ((kind = 'category') = (category_slug is not null))
);

alter table public.levels enable row level security;
alter table public.badges enable row level security;
create policy "public read" on public.levels for select to anon, authenticated using (true);
create policy "public read" on public.badges for select to anon, authenticated using (true);

-- ملخص نجوم الطفل الحالي (بيقرا تقدّمه هو بس عن طريق RLS)
create function public.my_stars()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with p as (
    select lesson_key, stars, updated_at,
           split_part(lesson_key, '/', 3) as cat,
           split_part(lesson_key, '/', 4) as topic
    from public.progress
    where user_id = (select auth.uid())
  ),
  g as (select stars from public.game_plays where user_id = (select auth.uid())),
  totals as (
    select
      coalesce((select sum(stars) from p), 0) + coalesce((select sum(stars) from g), 0) as stars,
      (select count(distinct lesson_key) from p where lesson_key like '/learn/%') as lessons,
      (select count(*) from g) as games,
      (select count(distinct lesson_key) from p where lesson_key like 'fun:cartoons:%') as cartoons
  ),
  cats as (
    select c.slug, c.title, c.short_title, c.orb_image, c.sort,
           coalesce(sum(p.stars), 0) as stars,
           count(distinct p.lesson_key) as lessons
    from public.categories c
    left join p on p.cat = c.slug and p.lesson_key like '/learn/%'
    group by c.slug
  ),
  recent as (
    select t.category_slug, t.slug, t.title, t.image, max(p.updated_at) as at
    from p
    join public.topics t on t.category_slug = p.cat and t.slug = p.topic
    where p.lesson_key like '/learn/%'
    group by t.id
    order by at desc
    limit 6
  ),
  b as (
    select bd.*,
      least(bd.goal, case bd.kind
        when 'stars' then (select stars from totals)
        when 'lessons' then (select lessons from totals)
        when 'games' then (select games from totals)
        when 'cartoons' then (select cartoons from totals)
        else (select lessons from cats where cats.slug = bd.category_slug)
      end) as value
    from public.badges bd
  )
  select jsonb_build_object(
    'stars', t.stars,
    'lessons', t.lessons,
    'games', t.games,
    'cartoons', t.cartoons,
    'level', (select to_jsonb(l) from public.levels l where l.min_stars <= t.stars order by l.min_stars desc limit 1),
    'next_level', (select to_jsonb(l) from public.levels l where l.min_stars > t.stars order by l.min_stars limit 1),
    'categories', coalesce((select jsonb_agg(jsonb_build_object(
        'slug', slug, 'title', short_title, 'image', orb_image, 'stars', stars, 'lessons', lessons) order by sort) from cats), '[]'::jsonb),
    'recent', coalesce((select jsonb_agg(jsonb_build_object(
        'category', category_slug, 'topic', slug, 'title', title, 'image', image) order by at desc) from recent), '[]'::jsonb),
    'badges', coalesce((select jsonb_agg(jsonb_build_object(
        'slug', slug, 'title', title, 'description', description, 'icon', icon,
        'goal', goal, 'value', value, 'earned', value >= goal) order by sort) from b), '[]'::jsonb)
  )
  from totals t;
$$;

revoke all on function public.my_stars() from public, anon;
grant execute on function public.my_stars() to authenticated;
