-- نصوص صفحة "مين هيتعلم دلوقتي؟" وإضافة طفل (بتتعدّل من لوحة التحكم)
insert into public.site_blocks (key, value) values ('kids', jsonb_build_object(
  'title', 'مين هيتعلم دلوقتي؟',
  'subtitle', 'اختار ملفك وابدأ رحلتك مع فانوس',
  'first_title', 'أهلاً بيك في فانوس!',
  'first_body', 'ضيف أول طفل علشان نسجّل نجومه وتقدّمه باسمه',
  'add', 'إضافة طفل',
  'add_title', 'طفل جديد',
  'edit_title', 'تعديل بيانات الطفل',
  'name_label', 'اسم الطفل',
  'age_label', 'العمر بالسنوات',
  'avatar_label', 'اختار شكله',
  'color_label', 'اختار لونه',
  'save', 'حفظ',
  'cancel', 'إلغاء',
  'limit_note', 'تقدر تضيف لحد {n} أطفال، وكل طفل له نجومه وتقدّمه لوحده',
  'parent_link', 'منطقة ولي الأمر',
  'stars', 'نجمة',
  'switch', 'غيّر الطفل',
  'avatars', jsonb_build_array('🦁', '🐼', '🐰', '🦊', '🐻', '🐯', '🐨', '🐸', '🦄', '🐧', '🐱', '🐶'),
  'colors', jsonb_build_array('#5EE0A0', '#FFB4A2', '#F5B83D', '#9EC5FF', '#C9A7FF', '#FF8FB1', '#7FE7E7', '#FFD86B')
))
on conflict (key) do nothing;
