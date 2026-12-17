# فانوس

منصة تعليمية وترفيهية للأطفال (٣–٨ سنوات): React + Vite + TypeScript + Tailwind، والباك إند Supabase.

كل المحتوى (الأقسام، المواضيع، الأرقام والحروف، الدروس، القصص، نصوص الصفحات، والصور) جاي من Supabase.
تقدّم الطفل والاشتراك متخزّنين في قاعدة البيانات كمان.

## التشغيل على جهازك

محتاج Node 20+ و Docker.

```bash
npm install
npx supabase start          # بيشغّل Supabase محلي (أول مرة بياخد وقت)
npx supabase db reset       # بيعمل الجداول ويملا البيانات ويرفع الصور
```

`npx supabase status` بيطلع لك الـ API URL والـ Publishable key. حطهم في `.env.local` (شوف `.env.example`)، وبعدين:

```bash
npm run dev
```

رسايل الإيميل (تأكيد الحساب ونسيت كلمة المرور) بتوصل محليًا على Mailpit: http://127.0.0.1:54324

## الرفع على مشروع Supabase حقيقي

```bash
npx supabase link --project-ref <project-ref>
npx supabase db push                # الجداول والصلاحيات
npx supabase db push --include-seed # أول مرة بس: البيانات الأولية
npx supabase seed buckets --remote  # الصور
```

من لوحة Supabase: Authentication ← Sign In / Providers ← فعّل **Anonymous sign-ins** (كل زائر بياخد حساب ضيف علشان تقدّمه يتحفظ).

وفي نفس المكان:
- **Email**: سيبه متفعّل مع **Confirm email**.
- **URL Configuration**: حط دومين الموقع في Site URL، وزوّد `https://<الدومين>/**` في Redirect URLs.
- **Emails ← Templates**: انسخ `supabase/templates/confirmation.html` و `recovery.html` (القوالب العربي) — دي مش بتترفع لوحدها.
- **Google / Apple** (اختياري): فعّلهم وحط الـ Client ID والـ Secret. الزراير بتشتغل لوحدها أول ما يتفعّلوا.
- الإيميل الافتراضي بتاع Supabase محدود (رسايل قليلة في الساعة) — للتشغيل الفعلي اربط SMTP خاص بيك من **Emails ← SMTP Settings**.

وفي الاستضافة حط `VITE_SUPABASE_URL` و `VITE_SUPABASE_PUBLISHABLE_KEY`.

## فين إيه

| المكان | فيه إيه |
| --- | --- |
| `supabase/migrations/` | الجداول والصلاحيات (RLS) |
| `supabase/seed.sql` | البيانات الأولية |
| `supabase/media/` | الصور اللي بتترفع على باكت `media` |
| `supabase/songs/` | ملفات الأناشيد (باكت `songs` الخاص) |
| `src/api/queries.ts` | كل قراءة البيانات (react-query) |
| `src/lib/progress.ts` | حفظ تقدّم الطفل |
| `src/lib/access.ts` | الاشتراك |
| `src/pages/billing/` | صفحة الخطط وإتمام الدفع |
| `src/lib/auth.ts` | الدخول والتسجيل ونقل تقدّم الضيف للحساب |
| `supabase/templates/` | قوالب رسايل الإيميل |

## تعديل المحتوى

المحتوى بيتعدّل من لوحة Supabase (Table Editor) أو بـ SQL، والصور من Storage ← `media`.
الموقع نفسه مش بيقدر يكتب على المحتوى؛ بيقرا بس.

بعد أي تعديل على الجداول حدّث الأنواع:

```bash
npx supabase gen types typescript --local > src/lib/database.types.ts
```

## الاشتراك

- الخطط والأسعار في جدول `plans`، والمميزات وطرق الدفع في `site_blocks` (المفتاح `subscribe`).
- التجربة المجانية بتبدأ من الدالة `start_trial` (مرة واحدة لكل حساب، ولازم حساب حقيقي).
- الدفع الفعلي لسه مش متوصل ببوابة دفع: الاشتراك المدفوع هيتكتب في جدول `subscriptions` من السيرفر بعد ما البوابة تأكد الدفع. الموقع نفسه عمره ما بيستقبل بيانات الكارت.

## Fun (الأناشيد والكرتون والألعاب)

- الأقسام والتصنيفات والعناصر في جداول `fun_sections` و `fun_categories` و `fun_items`.
- ملف كل أنشودة وكلماتها (بتوقيت كل سطر) في `fun_media`. المجاني بيشتغل للكل، والباقي للمشتركين بس، والقاعدة دي متطبقة على الجدول وعلى باكت `songs` الخاص نفسه.
- الألحان الحالية متولّدة بالكود كبداية. علشان تحط تسجيل حقيقي: ارفع الـ mp3 على باكت `songs` بنفس الاسم وعدّل توقيت الكلمات في `fun_media.lyrics` ومدة الأنشودة في `fun_items.seconds`.
- الكرتون: كل مسلسل ليه حلقات في `fun_episodes` (الأسماء للكل) و `fun_episode_scenes` (المشاهد: المجاني للكل والباقي للمشتركين). الحلقة بتتعرض بنفس مشغّل القصص (صورة بتتحرك + راوي + ترجمة) لحد ما الفيديوهات الحقيقية تترفع.
- "أكمل المشاهدة" متخزّن في `watch_history` لكل طفل، وبيتنقل للحساب لما ولي الأمر يسجّل.

## السرعة

- كل صفحة في ملف لوحدها وبتتحمّل وقت الحاجة، وباقي الصفحات بتتجهّز في الخلفية بعد ما الموقع يفتح.
- المكتبات الكبيرة (react / motion / supabase / react-query) في ملفات منفصلة بتتخزن في كاش المتصفح.
- كل الصور WebP (من ٥.٧ ميجا لـ ١.٦ ميجا)، والصور اللي تحت بتتحمّل لما توصلها (`loading="lazy"`).
- السحاب في الخلفية تدرّج ناعم من غير `blur`، والنجوم صور جاهزة مترسومة على canvas؛ ومفيش `backdrop-filter` على الكروت.
- القياس على موبايل متوسط: الـ scroll بقى ٥٣–٥٩ فريم في الثانية بدل ٢٢–٤٣.
