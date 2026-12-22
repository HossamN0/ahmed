-- صفحة "حسابي": ولي الأمر يقدر يمسح حسابه وكل بياناته (التقدّم، الاشتراك، البروفايل بيتمسحوا معاه بالـ cascade)
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null or coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, true) then
    raise exception 'لازم تكون مسجّل بحساب حقيقي' using errcode = 'P0001', hint = 'login_required';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
