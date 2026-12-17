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

## الرفع على مشروع Supabase حقيقي

```bash
npx supabase link --project-ref <project-ref>
npx supabase db push                # الجداول والصلاحيات
npx supabase db push --include-seed # أول مرة بس: البيانات الأولية
npx supabase seed buckets --remote  # الصور
```

من لوحة Supabase: Authentication ← Sign In / Providers ← فعّل **Anonymous sign-ins** (كل زائر بياخد حساب ضيف علشان تقدّمه يتحفظ).

وفي الاستضافة حط `VITE_SUPABASE_URL` و `VITE_SUPABASE_PUBLISHABLE_KEY`.

## فين إيه

| المكان | فيه إيه |
| --- | --- |
| `supabase/migrations/` | الجداول والصلاحيات (RLS) |
| `supabase/seed.sql` | البيانات الأولية |
| `supabase/media/` | الصور اللي بتترفع على باكت `media` |
| `src/api/queries.ts` | كل قراءة البيانات (react-query) |
| `src/lib/progress.ts` | حفظ تقدّم الطفل |
| `src/lib/access.ts` | الاشتراك |

## تعديل المحتوى

المحتوى بيتعدّل من لوحة Supabase (Table Editor) أو بـ SQL، والصور من Storage ← `media`.
الموقع نفسه مش بيقدر يكتب على المحتوى؛ بيقرا بس.

بعد أي تعديل على الجداول حدّث الأنواع:

```bash
npx supabase gen types typescript --local > src/lib/database.types.ts
```
