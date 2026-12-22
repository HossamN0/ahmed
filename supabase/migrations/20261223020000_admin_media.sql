-- لوحة التحكم: الأدمن يقدر يشوف ويرفع ويمسح الملفات في باكت الصور (media) والأناشيد (songs)
create policy "admin read files" on storage.objects for select to authenticated
  using (bucket_id in ('media', 'songs') and (select public.is_admin()));
create policy "admin upload files" on storage.objects for insert to authenticated
  with check (bucket_id in ('media', 'songs') and (select public.is_admin()));
create policy "admin update files" on storage.objects for update to authenticated
  using (bucket_id in ('media', 'songs') and (select public.is_admin()))
  with check (bucket_id in ('media', 'songs') and (select public.is_admin()));
create policy "admin delete files" on storage.objects for delete to authenticated
  using (bucket_id in ('media', 'songs') and (select public.is_admin()));

-- الملف ده مستخدم فين؟ (قبل ما الأدمن يمسحه) — بيدوّر في كل جداول المحتوى
create function public.admin_media_usage(p_path text)
returns table (table_name text, row_key text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  t text;
  k text;
begin
  if not public.is_admin() then
    raise exception 'admins only' using errcode = '42501';
  end if;
  foreach t in array array[
    'site_blocks', 'content_items', 'categories', 'topics', 'lessons', 'topic_items', 'stories',
    'fun_sections', 'fun_categories', 'fun_items', 'fun_media', 'fun_games', 'topic_concepts',
    'topic_activities', 'topic_words', 'plans', 'badges', 'levels'
  ] loop
    k := case t when 'site_blocks' then 'key' when 'fun_media' then 'item_id' when 'fun_games' then 'item_id'
                when 'levels' then 'rank' when 'categories' then 'slug' when 'fun_sections' then 'slug'
                when 'badges' then 'slug' when 'fun_categories' then 'slug' when 'plans' then 'slug' else 'id' end;
    return query execute format(
      'select %L::text, (x.%I)::text from public.%I x where position(%L in to_jsonb(x)::text) > 0 limit 20',
      t, k, t, '"' || p_path || '"'
    );
  end loop;
end;
$$;
revoke execute on function public.admin_media_usage(text) from public, anon;
grant execute on function public.admin_media_usage(text) to authenticated;
