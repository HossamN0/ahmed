-- موسوعة القصص الإسلامية: كل الأقسام بقت جاية من قاعدة البيانات
-- شكل صفحة القصص (شبكة أو رحلة مرقّمة) + نص البحث + فلاتر مخصّصة بدل فلتر السن
alter table public.topics
  add column search_placeholder text,
  add column story_view text not null default 'grid' check (story_view in ('grid', 'journey')),
  add column story_filters jsonb; -- [{id, label, icon}] — لو null بيظهر فلتر السن

-- لقب تحت الاسم (رضي الله عنه) + مجموعة للفلتر (الصحابة / الصحابيات ...)
alter table public.stories
  add column subtitle text,
  add column grp text;
