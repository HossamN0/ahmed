-- قسم Fun: الأناشيد والكرتون والألعاب

create table public.fun_sections (
  slug text primary key,                -- songs / cartoons / games
  title text not null,                  -- الأناشيد والأغاني
  subtitle text not null,               -- غنِّ مع فانوس
  image text not null,                  -- الدايرة في صفحة Fun
  search_placeholder text,
  promo jsonb,                          -- كارت الدعاية جوه القايمة
  sort int not null default 0
);

create table public.fun_categories (
  section text not null references public.fun_sections (slug) on delete cascade,
  slug text not null,
  title text not null,
  image text,
  icon text,
  sort int not null default 0,
  primary key (section, slug)
);

create table public.fun_items (
  id uuid primary key default gen_random_uuid(),
  section text not null references public.fun_sections (slug) on delete cascade,
  slug text not null,
  category text not null,
  title text not null,
  subtitle text,                        -- الحروف الأبجدية
  artist text,                          -- فانوس يغني
  image text not null,
  seconds int not null check (seconds > 0),
  age_min int not null,
  age_max int not null,
  free boolean not null default false,
  rating int check (rating between 1 and 5),
  badge text,                           -- حلقة جديدة
  featured boolean not null default false,
  sort int not null default 0,
  unique (section, slug),
  foreign key (section, category) references public.fun_categories (section, slug)
);
create index on public.fun_items (section, sort);

-- الملف نفسه + الكلمات: المجاني للكل والباقي للمشتركين
create table public.fun_media (
  item_id uuid primary key references public.fun_items (id) on delete cascade,
  path text not null unique,            -- جوه باكت songs (خاص)
  lyrics jsonb not null default '[]'    -- [{t: ثانية, line: سطر}]
);

alter table public.fun_sections enable row level security;
alter table public.fun_categories enable row level security;
alter table public.fun_items enable row level security;
alter table public.fun_media enable row level security;

create policy "public read" on public.fun_sections for select to anon, authenticated using (true);
create policy "public read" on public.fun_categories for select to anon, authenticated using (true);
create policy "public read" on public.fun_items for select to anon, authenticated using (true);
create policy "free or subscriber" on public.fun_media for select to anon, authenticated using (
  exists (select 1 from public.fun_items i where i.id = item_id and i.free)
  or (select public.is_subscriber())
);

revoke insert, update, delete, truncate on public.fun_sections, public.fun_categories, public.fun_items, public.fun_media from anon, authenticated;

-- ملفات الأناشيد في باكت خاص: نفس القاعدة
create policy "songs: free or subscriber" on storage.objects for select to anon, authenticated using (
  bucket_id = 'songs'
  and (
    exists (select 1 from public.fun_media m join public.fun_items i on i.id = m.item_id where m.path = name and i.free)
    or (select public.is_subscriber())
  )
);

-- التقدّم: Fun بيتسجل بمفتاح fun:<section>:<slug>
alter table public.progress drop constraint progress_activity_check;
alter table public.progress add constraint progress_activity_check check (activity in ('watch', 'listen', 'trace', 'choose', 'game', 'play'));
