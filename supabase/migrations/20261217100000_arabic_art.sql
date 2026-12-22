-- أقسام العربي: كروت الشرح والدروس ممكن تبقى "كتابة كبيرة" (art) بدل صورة
alter table public.topic_concepts alter column image drop not null;
alter table public.topic_concepts add column art text;
alter table public.topic_concepts add constraint topic_concepts_visual check (image is not null or art is not null);
alter table public.topic_activities alter column image drop not null;
alter table public.topic_activities add column art text;
alter table public.topic_activities add constraint topic_activities_visual check (image is not null or art is not null);
