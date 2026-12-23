-- "آخر حاجات عملها": كل حاجة مرة واحدة بس (آخر مرة اتفتحت)
create or replace function public.child_report(p_child uuid, p_days int default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  c public.children;
  d int := least(greatest(coalesce(p_days, 30), 1), 365);
  since date := public.local_today() - (least(greatest(coalesce(p_days, 30), 1), 365) - 1);
begin
  select * into c from public.children where id = p_child and parent_id = (select auth.uid());
  if not found then
    raise exception 'الطفل ده مش في حسابك' using hint = 'not_found';
  end if;

  return (
    with a as (select * from public.activity_log where child_id = c.id and day >= since),
    p as (select * from public.progress where child_id = c.id),
    g as (select * from public.game_plays where child_id = c.id),
    kinds as (
      select kind, sum(seconds) as seconds, sum(opens) as opens, count(distinct ref) as items from a group by kind
    ),
    cats as (
      select a.category as slug, coalesce(cat.short_title, fs.title, a.category) as title,
             sum(a.seconds) as seconds, sum(a.opens) as opens
      from a
      left join public.categories cat on cat.slug = a.category
      left join public.fun_sections fs on fs.slug = a.category
      where a.category <> ''
      group by a.category, cat.short_title, fs.title
    ),
    favs as (
      select ref, kind, max(title) as title, max(image) as image, sum(opens) as opens, sum(seconds) as seconds
      from a group by ref, kind
      order by sum(opens) * 60 + sum(seconds) desc
      limit 8
    ),
    days as (
      select gs::date as day, coalesce((select sum(seconds) from a where a.day = gs::date), 0) as seconds
      from generate_series(public.local_today() - 13, public.local_today(), interval '1 day') gs
    ),
    stars_cat as (
      select cat.slug, cat.short_title as title, cat.orb_image as image,
             coalesce(sum(p.stars), 0) as stars, count(distinct p.lesson_key) as lessons
      from public.categories cat
      left join p on split_part(p.lesson_key, '/', 3) = cat.slug and p.lesson_key like '/learn/%'
      group by cat.slug, cat.short_title, cat.orb_image, cat.sort
      order by cat.sort
    )
    select jsonb_build_object(
      'child', jsonb_build_object('id', c.id, 'name', c.name, 'avatar', c.avatar, 'color', c.color,
                                  'age', extract(year from public.local_today())::int - c.birth_year,
                                  'daily_minutes', c.daily_minutes, 'created_at', c.created_at),
      'days', d,
      'totals', jsonb_build_object(
        'stars', coalesce((select sum(stars) from p), 0) + coalesce((select sum(stars) from g), 0),
        'lessons', (select count(distinct lesson_key) from p where lesson_key like '/learn/%'),
        'games', (select count(*) from g),
        'songs', (select count(distinct lesson_key) from p where lesson_key like 'fun:songs:%'),
        'cartoons', (select count(distinct lesson_key) from p where lesson_key like 'fun:cartoons:%'),
        'seconds', coalesce((select sum(seconds) from a), 0),
        'today_seconds', coalesce((select sum(seconds) from a where day = public.local_today()), 0),
        'active_days', (select count(distinct day) from a where seconds > 0 or opens > 0),
        'last_seen', (select max(updated_at) from public.activity_log where child_id = c.id)
      ),
      'kinds', coalesce((select jsonb_agg(to_jsonb(k) order by k.seconds desc) from kinds k), '[]'::jsonb),
      'categories', coalesce((select jsonb_agg(to_jsonb(x) order by x.seconds desc, x.opens desc) from cats x), '[]'::jsonb),
      'favorites', coalesce((select jsonb_agg(to_jsonb(f)) from favs f), '[]'::jsonb),
      'daily', (select jsonb_agg(jsonb_build_object('day', day, 'seconds', seconds) order by day) from days),
      'stars_by_category', coalesce((select jsonb_agg(to_jsonb(s)) from stars_cat s), '[]'::jsonb),
      'recent', coalesce((
        select jsonb_agg(jsonb_build_object('ref', ref, 'kind', kind, 'title', title, 'image', image, 'at', updated_at, 'seconds', seconds) order by updated_at desc)
        from (
          select * from (
            select distinct on (ref) * from public.activity_log where child_id = c.id order by ref, updated_at desc
          ) x order by updated_at desc limit 12
        ) r
      ), '[]'::jsonb)
    )
  );
end;
$$;
