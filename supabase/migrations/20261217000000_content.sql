-- فانوس: جداول المحتوى + تقدّم الأطفال + الاشتراكات
-- المحتوى بيتقري لأي حد (حتى من غير تسجيل)، والتعديل من لوحة Supabase أو بمفتاح الخدمة بس.

-- ───────────── المحتوى العام ─────────────

-- نصوص وإعدادات الصفحات (الهيرو، الاختصارات، عناوين الأقسام...)
create table public.site_blocks (
  key text primary key,
  value jsonb not null
);

-- كروت المحتوى (أحدث المحتوى في الرئيسية، دروس مميزة في Learn)
create table public.content_items (
  id text primary key,
  section text not null check (section in ('home_latest', 'learn_featured')),
  title text not null,
  tags text[] not null default '{}',
  duration text,
  thumbnail text not null, -- مسار في باكت media
  link text,
  sort int not null default 0
);
create index on public.content_items (section, sort);

-- الأقسام (رياضيات، عربي، ...)
create table public.categories (
  slug text primary key,
  title text not null,
  short_title text not null, -- الاسم اللي تحت الكرة في صفحة Learn
  orb_image text not null,
  headline text,
  tagline_en text,
  subtitle text not null,
  decor text[] not null default '{}',
  topic_shape text not null default 'pill' check (topic_shape in ('pill', 'circle')),
  lessons_layout text not null default 'three' check (lessons_layout in ('three', 'two')),
  path jsonb, -- مسار التعلّم: {title, subtitle, reward, stars, steps:[{label,state}]}
  sort int not null default 0
);

-- مواضيع كل قسم
create table public.topics (
  id bigint generated always as identity primary key,
  category_slug text not null references public.categories (slug) on delete cascade,
  slug text not null,
  title text not null,
  image text not null,
  sort int not null default 0,
  -- شكل صفحة الموضوع: items = أرقام/حروف، stories = قصص، null = لسه
  layout text check (layout in ('items', 'stories')),
  page_title text,
  page_subtitle text,
  tagline jsonb, -- {colored, rest}
  decor text[] not null default '{}',
  item_kind text check (item_kind in ('numbers', 'letters')),
  lang text not null default 'ar-SA' check (lang in ('ar-SA', 'en-US')),
  dir text not null default 'rtl' check (dir in ('rtl', 'ltr')),
  meta text,
  choose_title text,
  unique (category_slug, slug)
);

-- دروس كل قسم (الكروت اللي في صفحة القسم)
create table public.lessons (
  id text primary key,
  category_slug text not null references public.categories (slug) on delete cascade,
  title text not null,
  thumbnail text not null,
  meta text[] not null default '{}',
  duration text,
  access text check (access in ('free', 'locked')),
  link text,
  thumb_has_ui boolean not null default false,
  sort int not null default 0
);
create index on public.lessons (category_slug, sort);

-- عناصر صفحات الأرقام والحروف
create table public.topic_items (
  id bigint generated always as identity primary key,
  topic_id bigint not null references public.topics (id) on delete cascade,
  slug text not null,
  sort int not null default 0,
  char text not null,
  name text not null,
  say text not null,
  examples jsonb not null default '[]', -- [{word, emoji, count}]
  image text,
  featured_title text not null,
  featured_desc text not null,
  lesson_title text not null,
  lesson_subtitle text not null,
  unique (topic_id, slug)
);

-- أسماء العدّ (تفاحة واحدة / تفاحتان / تفاحات) لأسئلة الأرقام
create table public.count_nouns (
  id int primary key,
  one text not null,
  two text not null,
  many text not null,
  emoji text not null
);

-- القصص (البيانات العامة: تظهر في القايمة لأي حد)
create table public.stories (
  id bigint generated always as identity primary key,
  topic_id bigint not null references public.topics (id) on delete cascade,
  slug text not null,
  sort int not null default 0,
  prophet text,
  title text not null,
  image text not null,
  image_wide text not null,
  coloring_image text,
  age_min int not null,
  age_max int not null,
  minutes int not null,
  free boolean not null default false,
  summary text not null,
  value text not null,
  question jsonb not null, -- {q, options[], answer}
  activity jsonb not null, -- {title, lines[]}
  unique (topic_id, slug)
);

-- نص القصة نفسه: للمجاني أو للمشترك بس
create table public.story_scenes (
  story_id bigint primary key references public.stories (id) on delete cascade,
  scenes text[] not null
);

-- ───────────── المستخدمين ─────────────

-- الاشتراكات (هتتملى من الدفع)
create table public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  status text not null check (status in ('active', 'canceled', 'expired')),
  current_period_end timestamptz not null,
  created_at timestamptz not null default now()
);

-- تقدّم الطفل: نشاط → عدد النجوم (١-٣)
create table public.progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson_key text not null,
  activity text not null check (activity in ('watch', 'listen', 'trace', 'choose', 'game')),
  stars int not null check (stars between 1 and 3),
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_key, activity)
);

-- هل المستخدم الحالي مشترك؟
create function public.is_subscriber()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.subscriptions s
    where s.user_id = (select auth.uid())
      and s.status = 'active'
      and s.current_period_end > now()
  );
$$;

-- حفظ النجوم: بيحتفظ بالأعلى بس
create function public.save_progress(p_lesson_key text, p_activity text, p_stars int)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.progress (user_id, lesson_key, activity, stars)
  values ((select auth.uid()), p_lesson_key, p_activity, p_stars)
  on conflict (user_id, lesson_key, activity)
  do update set stars = greatest(public.progress.stars, excluded.stars), updated_at = now();
$$;

-- ───────────── الصلاحيات (RLS) ─────────────

alter table public.site_blocks enable row level security;
alter table public.content_items enable row level security;
alter table public.categories enable row level security;
alter table public.topics enable row level security;
alter table public.lessons enable row level security;
alter table public.topic_items enable row level security;
alter table public.count_nouns enable row level security;
alter table public.stories enable row level security;
alter table public.story_scenes enable row level security;
alter table public.subscriptions enable row level security;
alter table public.progress enable row level security;

-- المحتوى العام: قراءة بس للكل
create policy "public read" on public.site_blocks for select to anon, authenticated using (true);
create policy "public read" on public.content_items for select to anon, authenticated using (true);
create policy "public read" on public.categories for select to anon, authenticated using (true);
create policy "public read" on public.topics for select to anon, authenticated using (true);
create policy "public read" on public.lessons for select to anon, authenticated using (true);
create policy "public read" on public.topic_items for select to anon, authenticated using (true);
create policy "public read" on public.count_nouns for select to anon, authenticated using (true);
create policy "public read" on public.stories for select to anon, authenticated using (true);

-- نص القصة: المجاني للكل، والمقفول للمشترك بس
create policy "free or subscriber" on public.story_scenes for select to anon, authenticated using (
  exists (select 1 from public.stories st where st.id = story_id and st.free)
  or (select public.is_subscriber())
);

-- الاشتراك: كل واحد يشوف اشتراكه بس (الكتابة من الدفع بمفتاح الخدمة)
create policy "own subscription" on public.subscriptions for select to authenticated using (user_id = (select auth.uid()));

-- التقدّم: كل طفل يشوف ويعدّل تقدّمه بس
create policy "own progress read" on public.progress for select to authenticated using (user_id = (select auth.uid()));
create policy "own progress insert" on public.progress for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own progress update" on public.progress for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- مفيش كتابة على المحتوى من الموقع
revoke insert, update, delete, truncate on
  public.site_blocks, public.content_items, public.categories, public.topics, public.lessons,
  public.topic_items, public.count_nouns, public.stories, public.story_scenes, public.subscriptions
from anon, authenticated;
revoke all on public.progress from anon;
revoke execute on function public.save_progress(text, text, int) from public, anon;
grant execute on function public.save_progress(text, text, int) to authenticated;
revoke execute on function public.is_subscriber() from public;
grant execute on function public.is_subscriber() to anon, authenticated;
