-- لوحة التحكم: الأدمن يقدر يعدّل كل المحتوى (من قاعدة البيانات نفسها، مش من اللوحة بس)
-- كل جدول محتوى بياخد سياسة "admin write" + صلاحيات insert/update/delete لـ authenticated
-- (الـ RLS بيمنع أي حد مش أدمن، والـ TRUNCATE ممنوع لأنه بيعدّي الـ RLS)
do $$
declare
  t text;
begin
  foreach t in array array[
    'site_blocks', 'content_items', 'categories', 'topics', 'lessons', 'topic_items', 'count_nouns',
    'stories', 'story_scenes', 'plans', 'fun_sections', 'fun_categories', 'fun_items', 'fun_media',
    'fun_episodes', 'fun_episode_scenes', 'fun_games', 'game_challenges', 'topic_concepts',
    'topic_activities', 'topic_activity_content', 'topic_words', 'levels', 'badges', 'legal_pages'
  ] loop
    execute format('create policy "admin read" on public.%I for select to authenticated using ((select public.is_admin()))', t);
    execute format('create policy "admin write" on public.%I for insert to authenticated with check ((select public.is_admin()))', t);
    execute format('create policy "admin update" on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('create policy "admin delete" on public.%I for delete to authenticated using ((select public.is_admin()))', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('revoke truncate on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- سجل التعديلات: مين عدّل إيه وإمتى (بيتكتب لوحده من trigger)
create table public.admin_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  admin_id uuid references auth.users (id) on delete set null,
  admin_email text,
  table_name text not null,
  action text not null check (action in ('insert', 'update', 'delete')),
  row_key text
);
create index on public.admin_log (at desc);
alter table public.admin_log enable row level security;
create policy "admin read" on public.admin_log for select to authenticated using ((select public.is_admin()));
revoke all on public.admin_log from anon;
revoke insert, update, delete, truncate on public.admin_log from authenticated;

create function public.log_admin_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  r jsonb := to_jsonb(coalesce(new, old));
begin
  -- بنسجّل بس التعديلات اللي جاية من حساب أدمن (مش الـ migrations والـ seed)
  if (select auth.uid()) is not null then
    insert into public.admin_log (admin_id, admin_email, table_name, action, row_key)
    values (
      (select auth.uid()),
      (select email from auth.users where id = (select auth.uid())),
      tg_table_name,
      lower(tg_op),
      coalesce(r ->> 'key', r ->> 'slug', r ->> 'id', r ->> 'item_id', r ->> 'activity_id', r ->> 'story_id', r ->> 'rank')
    );
  end if;
  return null;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'site_blocks', 'content_items', 'categories', 'topics', 'lessons', 'topic_items', 'count_nouns',
    'stories', 'story_scenes', 'plans', 'fun_sections', 'fun_categories', 'fun_items', 'fun_media',
    'fun_episodes', 'fun_episode_scenes', 'fun_games', 'game_challenges', 'topic_concepts',
    'topic_activities', 'topic_activity_content', 'topic_words', 'levels', 'badges', 'legal_pages'
  ] loop
    execute format('create trigger admin_log after insert or update or delete on public.%I for each row execute function public.log_admin_change()', t);
  end loop;
end $$;
