-- صفحات القصص بقت تنفع لأي قسم فيه دروس بالحكي (زي العلوم):
-- labels = كلام الصفحة (سؤال الدرس، الدرس التالي…) + شريط نجومي + تنبيه فوق الكروت
alter table public.topics add column story_labels jsonb;
-- compact = كارت طولي صغير من غير سن ودقائق (زي الفصول الأربعة)
alter table public.stories add column compact boolean not null default false;
