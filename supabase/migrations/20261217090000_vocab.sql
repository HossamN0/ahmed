-- أقسام الكلمات (الإنجليزي): كروت كلمة + معنى + صوت، أو حوار بفقاعات
alter table public.topics drop constraint topics_layout_check;
alter table public.topics add constraint topics_layout_check check (layout in ('items', 'stories', 'concepts', 'vocab'));
-- إعدادات الصفحة: العنوان الإنجليزي، المجموعات (أقسام أو فلاتر)، كلمة العدّاد، الحوار
alter table public.topics add column vocab jsonb;

create table public.topic_words (
  id bigint generated always as identity primary key,
  topic_id bigint not null references public.topics (id) on delete cascade,
  slug text not null,
  sort int not null default 0,
  word text not null, -- بالإنجليزي
  meaning text not null, -- بالعربي
  image text, -- لو مفيش صورة بنعرض emoji
  emoji text,
  grp text,
  say text, -- اللي بيتقال لما يدوس (لو مختلف عن الكلمة، زي صوت الحيوان)
  color text, -- لون الكلمة (الألوان)
  speaker text check (speaker in ('a', 'b')), -- في الحوار: مين اللي بيتكلم
  unique (topic_id, slug)
);
alter table public.topic_words enable row level security;
create policy "public read" on public.topic_words for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.topic_words from anon, authenticated;
create index on public.topic_words (topic_id, sort);
-- "قلتها بصوتي" في الحوار
alter table public.progress drop constraint progress_activity_check;
alter table public.progress add constraint progress_activity_check check (activity in ('watch', 'listen', 'trace', 'choose', 'game', 'play', 'say'));
