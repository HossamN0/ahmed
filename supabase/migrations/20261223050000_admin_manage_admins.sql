-- الأدمن يقدر يضيف أدمن تاني أو يشيله من اللوحة (مش نفسه، ومينفعش يفضل صفر أدمن)
create function public.admin_set_admin(p_id uuid, p_on boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.admin_guard();
  if p_id = (select auth.uid()) then
    raise exception 'مينفعش تغيّر صلاحيتك إنت' using errcode = '42501';
  end if;
  if not exists (select 1 from auth.users where id = p_id and not is_anonymous) then
    raise exception 'الحساب مش موجود' using errcode = 'P0002';
  end if;
  if p_on then
    insert into public.admins (user_id) values (p_id) on conflict do nothing;
  else
    delete from public.admins where user_id = p_id;
  end if;
  perform public.admin_log_action('admins', case when p_on then 'insert' else 'delete' end, p_id::text);
end;
$$;
revoke execute on function public.admin_set_admin(uuid, boolean) from public, anon;
grant execute on function public.admin_set_admin(uuid, boolean) to authenticated;
