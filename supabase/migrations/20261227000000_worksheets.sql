-- أوراق عمل للطباعة: البيانات العامة في worksheets، والمحتوى نفسه في worksheet_content
-- (المحتوى المدفوع مايتقريش غير للمشتركين أو الأدمن، زي الألعاب)
create table public.worksheets (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  category text not null check (char_length(category) between 1 and 40),
  kind text not null check (kind in ('trace', 'count', 'math', 'match', 'sequence', 'first_letter', 'image')),
  instructions text not null default '' check (char_length(instructions) <= 200),
  emoji text not null default '📝' check (char_length(emoji) <= 8),
  color text not null default '#FFC928' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  age_min int not null default 3 check (age_min between 1 and 14),
  age_max int not null default 8 check (age_max between 1 and 14),
  free boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
create table public.worksheet_content (
  worksheet_id uuid primary key references public.worksheets (id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 20000)
);
alter table public.worksheets enable row level security;
alter table public.worksheet_content enable row level security;
create policy "public read" on public.worksheets for select to anon, authenticated using (true);
create policy "free or subscriber" on public.worksheet_content for select to anon, authenticated
  using (exists (select 1 from public.worksheets w where w.id = worksheet_id and w.free) or (select public.is_subscriber()));
grant select on public.worksheets, public.worksheet_content to anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['worksheets', 'worksheet_content'] loop
    execute format('create policy "admin read" on public.%I for select to authenticated using ((select public.is_admin()))', t);
    execute format('create policy "admin write" on public.%I for insert to authenticated with check ((select public.is_admin()))', t);
    execute format('create policy "admin update" on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('create policy "admin delete" on public.%I for delete to authenticated using ((select public.is_admin()))', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('revoke truncate on public.%I from anon, authenticated', t);
    execute format('create trigger admin_log after insert or update or delete on public.%I for each row execute function public.log_admin_change()', t);
  end loop;
end $$;

-- الطباعة بتتسجّل في نشاط الطفل (فتظهر في التقارير)
alter table public.activity_log drop constraint activity_log_kind_check;
alter table public.activity_log add constraint activity_log_kind_check
  check (kind in ('lesson', 'story', 'vocab', 'concept', 'song', 'cartoon', 'game', 'activity', 'worksheet'));
update public.site_blocks
set value = jsonb_set(jsonb_set(value, '{kinds}', coalesce(value -> 'kinds', '{}') || '{"worksheet": "أوراق العمل"}'),
                      '{kind_icons}', coalesce(value -> 'kind_icons', '{}') || '{"worksheet": "🖨️"}')
where key = 'parent';

-- أوراق البداية
with w (sort, slug, title, category, kind, instructions, emoji, color, age_min, age_max, free, data) as (values
  (1, 'letters-1', 'تتبّع الحروف: أ ب ت ث', 'letters', 'trace', 'امشي بالقلم على النقط، وبعدين اكتب الحرف لوحدك', 'أ', '#FFC928', 3, 6, true, '{"items": ["أ", "ب", "ت", "ث"]}'),
  (2, 'letters-2', 'تتبّع الحروف: ج ح خ د', 'letters', 'trace', 'امشي بالقلم على النقط، وبعدين اكتب الحرف لوحدك', 'ج', '#FFC928', 3, 6, false, '{"items": ["ج", "ح", "خ", "د"]}'),
  (3, 'letters-3', 'تتبّع الحروف: ذ ر ز س', 'letters', 'trace', 'امشي بالقلم على النقط، وبعدين اكتب الحرف لوحدك', 'ر', '#FFC928', 3, 6, false, '{"items": ["ذ", "ر", "ز", "س"]}'),
  (4, 'numbers-1', 'تتبّع الأرقام من ١ لـ ٥', 'numbers', 'trace', 'تتبّع كل رقم وقول اسمه بصوت عالي', '١', '#7CC8FF', 3, 6, true, '{"items": ["١", "٢", "٣", "٤", "٥"]}'),
  (5, 'numbers-2', 'تتبّع الأرقام من ٦ لـ ١٠', 'numbers', 'trace', 'تتبّع كل رقم وقول اسمه بصوت عالي', '٦', '#7CC8FF', 4, 7, false, '{"items": ["٦", "٧", "٨", "٩", "١٠"]}'),
  (6, 'count-1', 'عدّ واكتب الرقم', 'numbers', 'count', 'عدّ الصور في كل سطر واكتب الرقم في المربع', '🍎', '#5EE0A0', 3, 6, true, '{"rows": [{"emoji": "🍎", "n": 3}, {"emoji": "⭐", "n": 5}, {"emoji": "🐟", "n": 2}, {"emoji": "🌸", "n": 4}, {"emoji": "🚗", "n": 6}]}'),
  (7, 'count-2', 'عدّ الحيوانات', 'numbers', 'count', 'عدّ الحيوانات في كل سطر واكتب الرقم في المربع', '🐰', '#5EE0A0', 4, 7, false, '{"rows": [{"emoji": "🐰", "n": 7}, {"emoji": "🐥", "n": 4}, {"emoji": "🐢", "n": 8}, {"emoji": "🦋", "n": 6}, {"emoji": "🐞", "n": 9}]}'),
  (8, 'add-1', 'جمع بالصور', 'math', 'math', 'عدّ الصور في المجموعتين واكتب الناتج', '➕', '#FF8FB1', 4, 7, true, '{"rows": [{"a": 1, "b": 2, "op": "+", "emoji": "🍌"}, {"a": 2, "b": 2, "op": "+", "emoji": "🎈"}, {"a": 3, "b": 1, "op": "+", "emoji": "⚽"}, {"a": 2, "b": 3, "op": "+", "emoji": "🍓"}]}'),
  (9, 'add-2', 'جمع لحد ١٠', 'math', 'math', 'عدّ الصور في المجموعتين واكتب الناتج', '🔟', '#FF8FB1', 5, 8, false, '{"rows": [{"a": 4, "b": 3, "op": "+", "emoji": "🍪"}, {"a": 5, "b": 2, "op": "+", "emoji": "🌟"}, {"a": 6, "b": 4, "op": "+", "emoji": "🧁"}, {"a": 3, "b": 5, "op": "+", "emoji": "🐠"}]}'),
  (10, 'sub-1', 'طرح بالصور', 'math', 'math', 'شيل الصور اللي عليها علامة واكتب الباقي', '➖', '#FF8FB1', 5, 8, false, '{"rows": [{"a": 5, "b": 2, "op": "-", "emoji": "🎈"}, {"a": 4, "b": 1, "op": "-", "emoji": "🍎"}, {"a": 6, "b": 3, "op": "-", "emoji": "🐤"}, {"a": 7, "b": 4, "op": "-", "emoji": "🍩"}]}'),
  (11, 'match-1', 'وصّل الكلمة بالصورة', 'words', 'match', 'ارسم خط من كل كلمة للصورة بتاعتها', '🔗', '#B79CFF', 4, 8, true, '{"pairs": [{"word": "قطة", "emoji": "🐱"}, {"word": "شمس", "emoji": "☀️"}, {"word": "تفاحة", "emoji": "🍎"}, {"word": "سمكة", "emoji": "🐟"}, {"word": "بيت", "emoji": "🏠"}]}'),
  (12, 'match-2', 'وصّل الحيوان باسمه', 'words', 'match', 'ارسم خط من كل حيوان لاسمه', '🦁', '#B79CFF', 4, 8, false, '{"pairs": [{"word": "أسد", "emoji": "🦁"}, {"word": "فيل", "emoji": "🐘"}, {"word": "زرافة", "emoji": "🦒"}, {"word": "أرنب", "emoji": "🐰"}, {"word": "حصان", "emoji": "🐴"}]}'),
  (13, 'words-1', 'تتبّع كلمات: بيت، باب، بطة', 'words', 'trace', 'تتبّع كل كلمة واقراها بصوت عالي', '🏠', '#B79CFF', 5, 8, false, '{"items": ["بيت", "باب", "بطة"]}'),
  (14, 'missing-1', 'كمّل الأرقام الناقصة', 'numbers', 'sequence', 'اكتب الرقم اللي ناقص في كل مربع فاضي', '🔢', '#7CC8FF', 4, 7, true, '{"rows": [[1, 2, null, 4, 5], [3, null, 5, 6, null], [null, 7, 8, null, 10], [2, 4, null, 8, null]]}'),
  (15, 'first-letter-1', 'أول حرف في الكلمة', 'letters', 'first_letter', 'لوّن الدايرة اللي فيها أول حرف من اسم الصورة', '🔤', '#FFC928', 4, 7, false, '{"rows": [{"emoji": "🐱", "word": "قطة", "choices": ["ق", "ب", "س"]}, {"emoji": "🐟", "word": "سمكة", "choices": ["م", "س", "ك"]}, {"emoji": "🏠", "word": "بيت", "choices": ["ت", "ي", "ب"]}, {"emoji": "🌙", "word": "قمر", "choices": ["ر", "ق", "م"]}, {"emoji": "🐘", "word": "فيل", "choices": ["ف", "ل", "ي"]}]}'),
  (16, 'english-1', 'Trace A B C D', 'english', 'trace', 'تتبّع الحروف الإنجليزي وقول صوت كل حرف', 'A', '#FFA45C', 4, 8, true, '{"items": ["A", "B", "C", "D"], "dir": "ltr"}')
), ins as (
  insert into public.worksheets (sort, slug, title, category, kind, instructions, emoji, color, age_min, age_max, free)
  select sort, slug, title, category, kind, instructions, emoji, color, age_min, age_max, free from w
  returning id, slug
)
insert into public.worksheet_content (worksheet_id, data)
select ins.id, w.data::jsonb from ins join w on w.slug = ins.slug;

insert into public.site_blocks (key, value) values ('worksheets', $j${
  "title": "أوراق عمل للطباعة",
  "subtitle": "اطبع، لوّن، اكتب، واتعلّم بعيد عن الشاشة",
  "all": "الكل",
  "categories": {"letters": "الحروف", "numbers": "الأرقام", "math": "الحساب", "words": "الكلمات", "english": "English"},
  "ages_label": "السن",
  "ages": "{min}-{max} سنين",
  "count": "{n} ورقة",
  "free": "مجانية",
  "print": "اطبع الورقة",
  "print_hint": "الورقة مقاس A4 — اختار \"بدون هوامش\" أو \"Fit to page\" من إعدادات الطباعة",
  "name": "الاسم",
  "date": "التاريخ",
  "locked_title": "الورقة دي للمشتركين",
  "locked_cta": "اشترك وافتح كل الأوراق",
  "related": "أوراق تانية ممكن تعجبك",
  "empty": "مفيش أوراق في القسم ده لسه",
  "back": "كل الأوراق",
  "tips_title": "نصايح للطباعة",
  "tips": ["اطبع بالأبيض والأسود — الورقة مصممة كده", "استخدم قلم رصاص أو ألوان شمع", "شجّع طفلك وحط له نجمة لما يخلّص ⭐"],
  "footer": "فانوس — اتعلّم والعب"
}$j$::jsonb)
on conflict (key) do nothing;
