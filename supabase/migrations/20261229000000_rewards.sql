-- سلسلة الأيام 🔥 + متجر النجوم وأوضة فانوس 🏠
-- النجوم اللي الطفل بيكسبها بتفضل زي ما هي (للمستويات والأوسمة)،
-- والمحفظة = النجوم المكسوبة + جوايز السلسلة − اللي اتصرف في المتجر.

-- ── جوايز السلسلة (الأدمن بيعدّلها)
create table public.streak_milestones (
  id bigint generated always as identity primary key,
  days int not null unique check (days between 2 and 365),
  stars int not null check (stars between 1 and 1000),
  icon text not null default '🔥' check (char_length(icon) between 1 and 16),
  title text not null check (char_length(btrim(title)) between 1 and 60)
);
insert into public.streak_milestones (days, stars, icon, title) values
  (3, 5, '🔥', '٣ أيام ورا بعض'),
  (7, 15, '🌟', 'أسبوع كامل'),
  (14, 30, '🚀', 'أسبوعين بطل'),
  (30, 60, '👑', 'شهر كامل');

-- ── حاجات المتجر: لون فانوس، قبعة، نضارة، صاحب، ديكور للأوضة، خلفية
create table public.shop_items (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(btrim(title)) between 1 and 40),
  kind text not null check (kind in ('color', 'hat', 'glasses', 'pet', 'decor', 'background')),
  price int not null check (price between 0 and 10000),
  -- emoji للقبعة/النضارة/الصاحب/الديكور، colors لفانوس، bg للخلفية، spot لمكان الديكور في الأوضة
  look jsonb not null default '{}' check (jsonb_typeof(look) = 'object'),
  active boolean not null default true,
  sort int not null default 0,
  check (kind <> 'decor' or look ->> 'spot' in ('wall-left', 'wall-right', 'window', 'shelf', 'floor-left', 'floor-right', 'rug'))
);

insert into public.shop_items (slug, title, kind, price, look, sort) values
  ('gold', 'دهبي', 'color', 0, '{"colors": ["#fff1a8", "#FFC928", "#d98a00"]}', 0),
  ('pink', 'بمبي', 'color', 20, '{"colors": ["#ffe0ee", "#ff8fc0", "#d9467f"]}', 1),
  ('sky', 'سماوي', 'color', 20, '{"colors": ["#e0f6ff", "#6fd0ff", "#1d8fd0"]}', 2),
  ('mint', 'نعناعي', 'color', 25, '{"colors": ["#e3ffe9", "#73e39a", "#22a356"]}', 3),
  ('purple', 'بنفسجي', 'color', 30, '{"colors": ["#f1e6ff", "#b58cff", "#7240d6"]}', 4),
  ('rainbow', 'قوس قزح', 'color', 80, '{"colors": ["#ff8fc0", "#ffd84d", "#6fd0ff"]}', 5),
  ('crown', 'تاج', 'hat', 40, '{"emoji": "👑"}', 10),
  ('cap', 'كاب', 'hat', 15, '{"emoji": "🧢"}', 11),
  ('grad', 'قبعة التخرج', 'hat', 50, '{"emoji": "🎓"}', 12),
  ('party', 'طرطور حفلة', 'hat', 20, '{"emoji": "🥳"}', 13),
  ('tophat', 'برنيطة', 'hat', 35, '{"emoji": "🎩"}', 14),
  ('flower', 'وردة', 'hat', 10, '{"emoji": "🌸"}', 15),
  ('sun', 'نضارة شمس', 'glasses', 15, '{"emoji": "🕶️"}', 20),
  ('nerd', 'نضارة شاطر', 'glasses', 20, '{"emoji": "👓"}', 21),
  ('cat', 'قطة', 'pet', 30, '{"emoji": "🐱"}', 30),
  ('bunny', 'أرنوب', 'pet', 30, '{"emoji": "🐰"}', 31),
  ('dino', 'دينو', 'pet', 45, '{"emoji": "🦖"}', 32),
  ('owl', 'بومة حكيمة', 'pet', 40, '{"emoji": "🦉"}', 33),
  ('unicorn', 'يونيكورن', 'pet', 90, '{"emoji": "🦄"}', 34),
  ('plant', 'زرعة', 'decor', 10, '{"emoji": "🪴", "spot": "floor-left"}', 40),
  ('bear', 'دبدوب', 'decor', 20, '{"emoji": "🧸", "spot": "floor-right"}', 41),
  ('rocket', 'صاروخ لعبة', 'decor', 35, '{"emoji": "🚀", "spot": "shelf"}', 42),
  ('books', 'كتب', 'decor', 15, '{"emoji": "📚", "spot": "shelf"}', 43),
  ('rainbow-art', 'رسمة قوس قزح', 'decor', 15, '{"emoji": "🌈", "spot": "wall-left"}', 44),
  ('globe', 'مجسم الكرة الأرضية', 'decor', 30, '{"emoji": "🌍", "spot": "wall-right"}', 45),
  ('moon-window', 'شباك القمر', 'decor', 25, '{"emoji": "🌙", "spot": "window"}', 46),
  ('ball', 'كورة', 'decor', 10, '{"emoji": "⚽", "spot": "rug"}', 47),
  ('night', 'ليل النجوم', 'background', 0, '{"bg": "linear-gradient(180deg,#1b2577,#0b1242 60%,#070b2e)"}', 50),
  ('garden', 'الجنينة', 'background', 40, '{"bg": "linear-gradient(180deg,#8fd8ff,#c9f0ff 55%,#7fd77a 56%,#3fae5a)"}', 51),
  ('space', 'الفضاء', 'background', 60, '{"bg": "radial-gradient(circle at 30% 20%,#6b3fd6,#1a0b4d 50%,#05021a)"}', 52),
  ('sea', 'تحت البحر', 'background', 60, '{"bg": "linear-gradient(180deg,#5fd3ff,#1b8fd0 50%,#0b3d7a)"}', 53),
  ('candy', 'أرض الحلويات', 'background', 70, '{"bg": "linear-gradient(180deg,#ffd6ec,#ffb3d9 50%,#ff8fc0)"}', 54);

-- ── اللي الطفل اشتراه، واللي لابسه/حاطه دلوقتي، والجوايز اللي استلمها
create table public.purchases (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  child_id uuid references public.children (id) on delete cascade,
  item_slug text not null references public.shop_items (slug) on delete cascade,
  price int not null,
  created_at timestamptz not null default now(),
  unique nulls not distinct (user_id, child_id, item_slug)
);
create table public.outfits (
  user_id uuid not null references auth.users (id) on delete cascade,
  child_id uuid references public.children (id) on delete cascade,
  slot text not null,
  item_slug text not null references public.shop_items (slug) on delete cascade,
  unique nulls not distinct (user_id, child_id, slot)
);
create table public.streak_claims (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  child_id uuid references public.children (id) on delete cascade,
  days int not null,
  stars int not null,
  claimed_at timestamptz not null default now(),
  unique nulls not distinct (user_id, child_id, days)
);
create index purchases_owner on public.purchases (user_id, child_id);
create index streak_claims_owner on public.streak_claims (user_id, child_id);

alter table public.streak_milestones enable row level security;
alter table public.shop_items enable row level security;
alter table public.purchases enable row level security;
alter table public.outfits enable row level security;
alter table public.streak_claims enable row level security;

create policy "public read" on public.streak_milestones for select to anon, authenticated using (true);
create policy "public read" on public.shop_items for select to anon, authenticated using (active);
create policy "admin read" on public.shop_items for select to authenticated using ((select public.is_admin()));
grant select on public.streak_milestones, public.shop_items to anon, authenticated;

-- الطفل بيقرا بتاعه بس، والكتابة عن طريق الدوال بس (علشان محدش يزوّد نجوم لنفسه)
do $$
declare t text;
begin
  foreach t in array array['purchases', 'outfits', 'streak_claims'] loop
    execute format('create policy "own read" on public.%I for select to authenticated using (user_id = (select auth.uid()) and child_id is not distinct from (select public.current_child()))', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
  foreach t in array array['streak_milestones', 'shop_items'] loop
    execute format('create policy "admin write" on public.%I for insert to authenticated with check ((select public.is_admin()))', t);
    execute format('create policy "admin update" on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('create policy "admin delete" on public.%I for delete to authenticated using ((select public.is_admin()))', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format('revoke truncate on public.%I from anon, authenticated', t);
    execute format('create trigger admin_log after insert or update or delete on public.%I for each row execute function public.log_admin_change()', t);
  end loop;
end $$;

-- ── أيام النشاط للطفل الحالي (أي درس أو لعبة أو كرتون أو نشاط)
create function public.my_active_days()
returns setof date
language sql
stable
security definer
set search_path = ''
as $$
  with me as (select (select auth.uid()) as u, public.current_child() as k)
  select distinct d from (
    select a.day as d from public.activity_log a, me where a.user_id = me.u and a.child_id is not distinct from me.k
    union all
    select (p.updated_at at time zone 'Africa/Cairo')::date from public.progress p, me where p.user_id = me.u and p.child_id is not distinct from me.k
    union all
    select (g.played_at at time zone 'Africa/Cairo')::date from public.game_plays g, me where g.user_id = me.u and g.child_id is not distinct from me.k
  ) x where d is not null;
$$;
revoke execute on function public.my_active_days() from public, anon, authenticated;

-- السلسلة: الحالية (لسه شغالة لو لعب النهارده أو امبارح) وأطول سلسلة
create function public.streak_info()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with d as (select d from public.my_active_days() d),
  g as (select d, d - (row_number() over (order by d))::int as grp from d),
  runs as (select min(d) as s, max(d) as e, count(*)::int as n from g group by grp)
  select jsonb_build_object(
    'current', coalesce((select n from runs where e >= public.local_today() - 1 order by e desc limit 1), 0),
    'best', coalesce((select max(n) from runs), 0),
    'today', exists (select 1 from d where d = public.local_today()),
    'week', (select jsonb_agg(jsonb_build_object('day', x::date, 'done', exists (select 1 from d where d.d = x::date)) order by x)
             from generate_series(public.local_today() - 6, public.local_today(), interval '1 day') x)
  );
$$;
revoke execute on function public.streak_info() from public, anon, authenticated;

-- المحفظة: كل النجوم المكسوبة + جوايز السلسلة − المصروف
create function public.wallet_stars()
returns int
language sql
stable
security definer
set search_path = ''
as $$
  with me as (select (select auth.uid()) as u, public.current_child() as k)
  select (
    coalesce((select sum(p.stars) from public.progress p, me where p.user_id = me.u and p.child_id is not distinct from me.k), 0)
    + coalesce((select sum(g.stars) from public.game_plays g, me where g.user_id = me.u and g.child_id is not distinct from me.k), 0)
    + coalesce((select sum(c.stars) from public.streak_claims c, me where c.user_id = me.u and c.child_id is not distinct from me.k), 0)
    - coalesce((select sum(b.price) from public.purchases b, me where b.user_id = me.u and b.child_id is not distinct from me.k), 0)
  )::int;
$$;
revoke execute on function public.wallet_stars() from public, anon, authenticated;

-- كل اللي صفحة الأوضة محتاجاه في طلب واحد
create function public.my_rewards()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  kid uuid := public.current_child();
  s jsonb;
begin
  if me is null then
    raise exception 'لازم تدخل الأول' using errcode = '42501';
  end if;
  s := public.streak_info();
  return jsonb_build_object(
    'wallet', public.wallet_stars(),
    'streak', s,
    'milestones', coalesce((select jsonb_agg(jsonb_build_object(
        'days', m.days, 'stars', m.stars, 'icon', m.icon, 'title', m.title,
        'claimed', c.days is not null, 'ready', c.days is null and (s ->> 'best')::int >= m.days) order by m.days)
      from public.streak_milestones m
      left join public.streak_claims c on c.days = m.days and c.user_id = me and c.child_id is not distinct from kid), '[]'::jsonb),
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'slug', i.slug, 'title', i.title, 'kind', i.kind, 'price', i.price, 'look', i.look,
        'owned', i.price = 0 or b.item_slug is not null) order by i.sort, i.slug)
      from public.shop_items i
      left join public.purchases b on b.item_slug = i.slug and b.user_id = me and b.child_id is not distinct from kid
      where i.active), '[]'::jsonb),
    'outfit', coalesce((select jsonb_object_agg(o.slot, o.item_slug) from public.outfits o
      join public.shop_items i on i.slug = o.item_slug and i.active
      where o.user_id = me and o.child_id is not distinct from kid), '{}'::jsonb)
  );
end;
$$;

-- استلام جايزة السلسلة (مرة واحدة لكل جايزة)
create function public.claim_streak(p_days int)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  kid uuid := public.current_child();
  m public.streak_milestones;
begin
  if me is null then raise exception 'لازم تدخل الأول' using errcode = '42501'; end if;
  select * into m from public.streak_milestones where days = p_days;
  if not found then raise exception 'الجايزة دي مش موجودة' using hint = 'no_milestone'; end if;
  if (public.streak_info() ->> 'best')::int < m.days then
    raise exception 'لسه موصلتش للجايزة دي' using hint = 'not_yet';
  end if;
  insert into public.streak_claims (user_id, child_id, days, stars) values (me, kid, m.days, m.stars)
  on conflict do nothing;
  if not found then raise exception 'الجايزة دي اتاخدت قبل كده' using hint = 'claimed'; end if;
  return public.wallet_stars();
end;
$$;

-- مكان الحاجة: كل نوع ليه مكان واحد، والديكور مكانه في الأوضة
create function public.item_slot(i public.shop_items)
returns text
language sql
immutable
set search_path = ''
as $$ select case when i.kind = 'decor' then 'decor:' || (i.look ->> 'spot') else i.kind end $$;

-- الشرا: لازم النجوم تكفي، وبعد الشرا بيتلبس على طول
create function public.buy_item(p_slug text)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  kid uuid := public.current_child();
  i public.shop_items;
begin
  if me is null then raise exception 'لازم تدخل الأول' using errcode = '42501'; end if;
  -- قفل على صاحب المحفظة علشان طلبين في نفس اللحظة مايصرفوش نفس النجوم
  perform pg_advisory_xact_lock(hashtext(me::text || coalesce(kid::text, '')));
  select * into i from public.shop_items where slug = p_slug and active;
  if not found then raise exception 'الحاجة دي مش موجودة' using hint = 'no_item'; end if;
  if i.price > 0 then
    if exists (select 1 from public.purchases where user_id = me and child_id is not distinct from kid and item_slug = i.slug) then
      raise exception 'إنت عندك دي خلاص' using hint = 'owned';
    end if;
    if public.wallet_stars() < i.price then
      raise exception 'النجوم مش مكفية' using hint = 'not_enough';
    end if;
    insert into public.purchases (user_id, child_id, item_slug, price) values (me, kid, i.slug, i.price);
  end if;
  insert into public.outfits (user_id, child_id, slot, item_slug) values (me, kid, public.item_slot(i), i.slug)
  on conflict (user_id, child_id, slot) do update set item_slug = excluded.item_slug;
  return public.wallet_stars();
end;
$$;

-- لبس/قلع حاجة الطفل عنده
create function public.equip_item(p_slug text, p_on boolean default true)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  kid uuid := public.current_child();
  i public.shop_items;
begin
  if me is null then raise exception 'لازم تدخل الأول' using errcode = '42501'; end if;
  select * into i from public.shop_items where slug = p_slug and active;
  if not found then raise exception 'الحاجة دي مش موجودة' using hint = 'no_item'; end if;
  if i.price > 0 and not exists (select 1 from public.purchases where user_id = me and child_id is not distinct from kid and item_slug = i.slug) then
    raise exception 'لازم تشتريها الأول' using hint = 'not_owned';
  end if;
  if p_on then
    insert into public.outfits (user_id, child_id, slot, item_slug) values (me, kid, public.item_slot(i), i.slug)
    on conflict (user_id, child_id, slot) do update set item_slug = excluded.item_slug;
  else
    delete from public.outfits where user_id = me and child_id is not distinct from kid and item_slug = i.slug;
  end if;
end;
$$;

do $$
declare f text;
begin
  foreach f in array array['my_rewards()', 'claim_streak(int)', 'buy_item(text)', 'equip_item(text,boolean)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- لما الزائر يعمل حساب: حاجاته وجوايزه بتتنقل معاه زي النجوم
create or replace function public.claim_guest_rewards(p_guest uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  kid uuid := public.current_child();
begin
  if me is null or p_guest = me or not exists (select 1 from auth.users where id = p_guest and is_anonymous) then return; end if;
  insert into public.purchases (user_id, child_id, item_slug, price)
    select me, kid, item_slug, price from public.purchases where user_id = p_guest on conflict do nothing;
  insert into public.streak_claims (user_id, child_id, days, stars)
    select me, kid, days, stars from public.streak_claims where user_id = p_guest on conflict do nothing;
  insert into public.outfits (user_id, child_id, slot, item_slug)
    select me, kid, slot, item_slug from public.outfits where user_id = p_guest on conflict do nothing;
end;
$$;
revoke execute on function public.claim_guest_rewards(uuid) from public, anon, authenticated;


-- نقل التقدّم بقى بينقل المشتريات والجوايز كمان قبل ما حساب الزائر يتمسح
create or replace function public.claim_guest_progress(p_guest uuid)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  kid uuid := public.current_child();
  moved int;
begin
  if me is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'لازم تكون مسجّل بحساب حقيقي';
  end if;
  if p_guest = me or not exists (select 1 from auth.users u where u.id = p_guest and u.is_anonymous) then
    return 0;
  end if;

  insert into public.progress (user_id, child_id, lesson_key, activity, stars)
  select me, kid, g.lesson_key, g.activity, g.stars from public.progress g where g.user_id = p_guest
  on conflict (user_id, child_id, lesson_key, activity)
  do update set stars = greatest(public.progress.stars, excluded.stars), updated_at = now();
  get diagnostics moved = row_count;

  insert into public.watch_history (user_id, child_id, item_id, episode, scene, total, updated_at)
  select me, kid, g.item_id, g.episode, g.scene, g.total, g.updated_at from public.watch_history g where g.user_id = p_guest
  on conflict (user_id, child_id, item_id) do update
    set episode = excluded.episode, scene = excluded.scene, total = excluded.total, updated_at = excluded.updated_at
    where excluded.updated_at > public.watch_history.updated_at;

  update public.game_plays set user_id = me, child_id = kid where user_id = p_guest;
  update public.activity_log set user_id = me, child_id = kid where user_id = p_guest;

  perform public.claim_guest_rewards(p_guest);
  delete from auth.users where id = p_guest;
  return moved;
end;
$$;
