-- البحث في كل المحتوى (الصفحة الرئيسية ← /search)

-- تطبيع عربي: من غير تشكيل ولا تطويل، وأ/إ/آ = ا، ة = ه، ى = ي
create function public.ar_norm(t text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select lower(translate(regexp_replace(coalesce(t, ''), '[ًٌٍَُِّْـ]', '', 'g'), 'أإآةى', 'اااهي'))
$$;

create function public.search_content(q text)
returns table (kind text, title text, subtitle text, image text, emoji text, link text, free boolean)
language sql
stable
security invoker
set search_path = ''
as $$
  with term as (select public.ar_norm(trim(q)) as t),
  hits as (
    -- المواضيع
    select 'topic' as kind, tp.title, c.short_title as subtitle, tp.image, null::text as emoji,
           '/learn/' || tp.category_slug || '/' || tp.slug as link, null::boolean as free, 1 as prio,
           public.ar_norm(tp.title || ' ' || coalesce(tp.page_title, '')) as hay
    from public.topics tp join public.categories c on c.slug = tp.category_slug
    union all
    -- القصص والدروس المحكية
    select 'story', s.title, tp.title, s.image, null, '/learn/' || tp.category_slug || '/' || tp.slug || '/' || s.slug, s.free, 2,
           public.ar_norm(s.title || ' ' || coalesce(s.prophet, '') || ' ' || coalesce(s.summary, ''))
    from public.stories s join public.topics tp on tp.id = s.topic_id
    union all
    -- الدروس التفاعلية
    select 'activity', a.title, tp.title, a.image, a.art, '/learn/' || tp.category_slug || '/' || tp.slug || '/' || a.slug, a.free, 3,
           public.ar_norm(a.title || ' ' || tp.title)
    from public.topic_activities a join public.topics tp on tp.id = a.topic_id
    union all
    -- الحروف والأرقام
    select 'item', i.name, tp.title, i.image, i.char, '/learn/' || tp.category_slug || '/' || tp.slug || '/' || i.slug, null, 4,
           public.ar_norm(i.char || ' ' || i.name || ' ' || coalesce(i.lesson_title, ''))
    from public.topic_items i join public.topics tp on tp.id = i.topic_id
    union all
    -- الكلمات
    select 'word', w.word, coalesce(w.meaning, tp.title), w.image, w.emoji, '/learn/' || tp.category_slug || '/' || tp.slug, null, 5,
           public.ar_norm(w.word || ' ' || coalesce(w.meaning, ''))
    from public.topic_words w join public.topics tp on tp.id = w.topic_id
    union all
    -- الأناشيد والكرتون والألعاب
    select case f.section when 'songs' then 'song' when 'cartoons' then 'cartoon' else 'game' end,
           f.title, coalesce(f.subtitle, f.artist, ''), f.image, null,
           case f.section when 'songs' then '/fun/songs?play=' || f.slug else '/fun/' || f.section || '/' || f.slug end,
           f.free, 6, public.ar_norm(f.title || ' ' || coalesce(f.subtitle, '') || ' ' || coalesce(f.artist, ''))
    from public.fun_items f
  )
  select h.kind, h.title, h.subtitle, h.image, h.emoji, h.link, h.free
  from hits h, term
  where length(term.t) >= 2 and h.hay like '%' || replace(replace(term.t, '%', ''), '_', '') || '%'
  order by (public.ar_norm(h.title) like term.t || '%') desc, h.prio, h.title
  limit 60
$$;

grant execute on function public.search_content(text) to anon, authenticated;
