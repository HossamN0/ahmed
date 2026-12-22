-- مراجعة الأمان: الجداول الجديدة كانت واخدة صلاحيات كتابة افتراضية (الـ RLS كان مانعها، بس TRUNCATE بيعدّي الـ RLS)
revoke insert, update, delete, truncate on public.levels, public.badges, public.legal_pages from anon, authenticated;
-- التقدّم بيتكتب من save_progress بس (insert/update بسياسات صاحبه)، والمسح/التفريغ ممنوع
revoke delete, truncate on public.progress from anon, authenticated;
revoke truncate on public.watch_history from anon, authenticated;

-- "عرض الكل" جنب "دروس مختارة لك" في صفحة القسم (فاضي = من غير زرار)
alter table public.categories add column lessons_more text;
