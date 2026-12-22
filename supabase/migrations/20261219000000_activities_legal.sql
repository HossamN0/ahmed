-- صفحات الشروط وسياسة الخصوصية: المحتوى كله من هنا
create table public.legal_pages (
  slug text primary key check (slug in ('terms', 'privacy')),
  title text not null,
  intro text not null,
  updated_on date not null,
  sections jsonb not null default '[]' -- [{title, body}]
);
alter table public.legal_pages enable row level security;
create policy "public read" on public.legal_pages for select to anon, authenticated using (true);
