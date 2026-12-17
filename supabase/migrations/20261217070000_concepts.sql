-- أقسام الرياضيات (وغيرها): كروت شرح بصوت + دروس تفاعلية + مسار التعلّم
alter table public.topics drop constraint topics_layout_check;
alter table public.topics add constraint topics_layout_check check (layout in ('items', 'stories', 'concepts'));

-- كروت الشرح: tile = كارت صغير (الأشكال)، panel = لوحة كبيرة (الجمع، الطرح...)
create table public.topic_concepts (
  id bigint generated always as identity primary key,
  topic_id bigint not null references public.topics (id) on delete cascade,
  sort int not null default 0,
  size text not null default 'panel' check (size in ('tile', 'panel')),
  title text not null,
  caption text,
  image text not null,
  say text not null -- اللي بيتقال لما الطفل يدوس على السمّاعة
);

-- الدروس التفاعلية (الاسم والصورة للكل)
create table public.topic_activities (
  id bigint generated always as identity primary key,
  topic_id bigint not null references public.topics (id) on delete cascade,
  slug text not null,
  sort int not null default 0,
  title text not null,
  image text not null,
  free boolean not null default false,
  unique (topic_id, slug)
);

-- أسئلة الدرس نفسها: المجاني للكل والباقي للمشتركين
create table public.topic_activity_content (
  activity_id bigint primary key references public.topic_activities (id) on delete cascade,
  config jsonb not null
);

alter table public.topic_concepts enable row level security;
alter table public.topic_activities enable row level security;
alter table public.topic_activity_content enable row level security;
create policy "public read" on public.topic_concepts for select to anon, authenticated using (true);
create policy "public read" on public.topic_activities for select to anon, authenticated using (true);
create policy "free or subscriber" on public.topic_activity_content for select to anon, authenticated using (
  exists (select 1 from public.topic_activities a where a.id = activity_id and a.free)
  or (select public.is_subscriber())
);
revoke insert, update, delete, truncate on public.topic_concepts, public.topic_activities, public.topic_activity_content from anon, authenticated;
create index on public.topic_concepts (topic_id, sort);
create index on public.topic_activities (topic_id, sort);

-- إعدادات صفحة الموضوع لما يكون concepts
alter table public.topics add column reward_image text; -- الجايزة في آخر مسار التعلّم
