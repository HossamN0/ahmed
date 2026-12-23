-- زرار آخر صفحة السياسات بقى يودّي للدعم
update public.site_blocks set value = value || '{"back": "عندك سؤال؟ كلّم الدعم"}'::jsonb where key = 'legal' and value ->> 'back' = 'رجوع للتسجيل';
