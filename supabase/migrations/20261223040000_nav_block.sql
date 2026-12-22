-- القايمة اللي فوق والشريط اللي تحت بقوا من قاعدة البيانات (بيتعدّلوا من لوحة التحكم ← نصوص الصفحات)
insert into public.site_blocks (key, value) values ('nav', jsonb_build_object(
  'header', jsonb_build_array(
    jsonb_build_object('to', '/', 'label', 'الرئيسية'),
    jsonb_build_object('to', '/fun/cartoons', 'label', 'الفيديوهات'),
    jsonb_build_object('to', '/learn/islamic-stories/prophets', 'label', 'القصص'),
    jsonb_build_object('to', '/fun/games', 'label', 'الألعاب'),
    jsonb_build_object('to', '/activities', 'label', 'الأنشطة')
  ),
  'bottom', jsonb_build_array(
    jsonb_build_object('to', '/', 'label', 'الرئيسية', 'icon', '🏠'),
    jsonb_build_object('to', '/learn', 'label', 'Learn', 'icon', '🎓'),
    jsonb_build_object('to', '/fun', 'label', 'Fun', 'icon', '🤩'),
    jsonb_build_object('to', '/stars', 'label', 'نجومي', 'icon', '⭐')
  ),
  'register', '★ سجّل الآن',
  'back', 'رجوع',
  'account', '👤 حسابي',
  'logout', '👋 تسجيل الخروج'
))
on conflict (key) do nothing;
