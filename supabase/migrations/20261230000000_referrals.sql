-- ادعي صاحبك: كل ولي أمر ليه كود، وصاحبه لما يسجّل بيه الاتنين بياخدوا أيام ببلاش

create table public.referral_settings (
  id int primary key default 1 check (id = 1),
  enabled boolean not null default true,
  friend_days int not null default 7 check (friend_days between 0 and 60),
  inviter_days int not null default 7 check (inviter_days between 0 and 60),
  max_rewards int not null default 10 check (max_rewards between 0 and 100),
  window_days int not null default 7 check (window_days between 1 and 60)  -- لازم يستخدم الكود خلال كام يوم من التسجيل
);
insert into public.referral_settings default values;

create table public.referral_codes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  code text not null unique check (code ~ '^[A-Z2-9]{6}$'),
  created_at timestamptz not null default now()
);

create table public.referrals (
  id bigint generated always as identity primary key,
  inviter_id uuid references auth.users (id) on delete set null,
  friend_id uuid not null unique references auth.users (id) on delete cascade,
  code text not null,
  friend_days int not null,
  inviter_days int not null,
  created_at timestamptz not null default now()
);
create index on public.referrals (inviter_id);

alter table public.referral_settings enable row level security;
alter table public.referral_codes enable row level security;
alter table public.referrals enable row level security;

create policy "public read" on public.referral_settings for select to anon, authenticated using (true);
create policy "admin update" on public.referral_settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.referral_settings from anon, authenticated;
grant select on public.referral_settings to anon, authenticated;
grant update on public.referral_settings to authenticated;
create trigger admin_log after update on public.referral_settings for each row execute function public.log_admin_change();

create policy "own code" on public.referral_codes for select to authenticated using (user_id = (select auth.uid()));
create policy "own referrals" on public.referrals for select to authenticated
  using (inviter_id = (select auth.uid()) or friend_id = (select auth.uid()));
create policy "admin read" on public.referrals for select to authenticated using ((select public.is_admin()));
revoke all on public.referral_codes, public.referrals from anon, authenticated;
grant select on public.referral_codes, public.referrals to authenticated;

-- أيام ببلاش: لو عنده اشتراك شغال بتتزوّد على آخره، ولو لأ بيبدأ فترة تجربة
-- (من غير ما تتحسب عليه التجربة المجانية العادية)
create function public.grant_free_days(p_user uuid, p_days int)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_days <= 0 then return; end if;
  insert into public.subscriptions (user_id, status, current_period_end, plan, cancel_at_period_end)
  values (p_user, 'trialing', now() + make_interval(days => p_days), (select slug from public.plans order by sort limit 1), true)
  on conflict (user_id) do update set
    current_period_end = case
      when subscriptions.status in ('trialing', 'active') and subscriptions.current_period_end > now()
        then subscriptions.current_period_end + make_interval(days => p_days)
      else now() + make_interval(days => p_days) end,
    status = case
      when subscriptions.status in ('trialing', 'active') and subscriptions.current_period_end > now() then subscriptions.status
      else 'trialing' end,
    plan = coalesce(subscriptions.plan, excluded.plan),
    cancel_at_period_end = case
      when subscriptions.status in ('trialing', 'active') and subscriptions.current_period_end > now() then subscriptions.cancel_at_period_end
      else true end;
end;
$$;
revoke execute on function public.grant_free_days(uuid, int) from public, anon, authenticated;

-- كودي وإحصائياته (بيتعمل الكود أول مرة)
create function public.my_referral()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  c text;
  s public.referral_settings;
  abc constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
  if uid is null or coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, true) then
    raise exception 'لازم تسجّل بحساب الأول' using errcode = 'P0001', hint = 'login_required';
  end if;
  select code into c from public.referral_codes where user_id = uid;
  while c is null loop
    c := (select string_agg(substr(abc, 1 + floor(random() * length(abc))::int, 1), '') from generate_series(1, 6));
    begin
      insert into public.referral_codes (user_id, code) values (uid, c);
    exception when unique_violation then
      select code into c from public.referral_codes where user_id = uid;  -- يا إما الكود متاخد يا إما اتعمل في نفس اللحظة
    end;
  end loop;
  select * into s from public.referral_settings;
  return jsonb_build_object(
    'code', c,
    'enabled', s.enabled,
    'friend_days', s.friend_days,
    'inviter_days', s.inviter_days,
    'max_rewards', s.max_rewards,
    'friends', (select count(*) from public.referrals where inviter_id = uid),
    'days_earned', (select coalesce(sum(inviter_days), 0) from public.referrals where inviter_id = uid),
    'rewarded', (select count(*) from public.referrals where inviter_id = uid and inviter_days > 0),
    'invited_by', exists (select 1 from public.referrals where friend_id = uid)
  );
end;
$$;

-- صفحة الدعوة: الكود ده صحيح؟ (من غير ما يبان مين صاحبه)
create function public.referral_info(p_code text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'valid', s.enabled and exists (select 1 from public.referral_codes where code = upper(trim(p_code))),
    'friend_days', s.friend_days)
  from public.referral_settings s;
$$;

-- الصاحب الجديد بيستخدم الكود (مرة واحدة، وخلال أيام من تسجيله، وإيميله متأكد)
create function public.claim_referral(p_code text)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  s public.referral_settings;
  inviter uuid;
  u auth.users;
  inv_days int;
begin
  if uid is null or coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, true) then
    raise exception 'لازم تسجّل بحساب الأول' using errcode = 'P0001', hint = 'login_required';
  end if;
  select * into s from public.referral_settings;
  if not s.enabled then
    raise exception 'الدعوات متوقفة دلوقتي' using errcode = 'P0001', hint = 'disabled';
  end if;
  select user_id into inviter from public.referral_codes where code = upper(trim(p_code));
  if inviter is null then
    raise exception 'الكود ده مش صحيح' using errcode = 'P0001', hint = 'bad_code';
  end if;
  if inviter = uid then
    raise exception 'مينفعش تستخدم كودك' using errcode = 'P0001', hint = 'own_code';
  end if;
  perform pg_advisory_xact_lock(hashtext('referral:' || uid::text));
  if exists (select 1 from public.referrals where friend_id = uid) then
    raise exception 'استخدمت دعوة قبل كده' using errcode = 'P0001', hint = 'already';
  end if;
  select * into u from auth.users where id = uid;
  if u.email_confirmed_at is null then
    raise exception 'أكّد إيميلك الأول' using errcode = 'P0001', hint = 'confirm_email';
  end if;
  if u.created_at < now() - make_interval(days => s.window_days) then
    raise exception 'الدعوة للحسابات الجديدة بس' using errcode = 'P0001', hint = 'too_old';
  end if;
  -- الحسابين ميكونوش دعوا بعض
  if exists (select 1 from public.referrals where friend_id = inviter and inviter_id = uid) then
    raise exception 'مينفعش تدعوا بعض' using errcode = 'P0001', hint = 'own_code';
  end if;

  perform pg_advisory_xact_lock(hashtext('referral:' || inviter::text));
  inv_days := case when (select count(*) from public.referrals where inviter_id = inviter and inviter_days > 0) < s.max_rewards
    then s.inviter_days else 0 end;
  insert into public.referrals (inviter_id, friend_id, code, friend_days, inviter_days)
  values (inviter, uid, upper(trim(p_code)), s.friend_days, inv_days);
  perform public.grant_free_days(uid, s.friend_days);
  perform public.grant_free_days(inviter, inv_days);
  return s.friend_days;
end;
$$;

revoke execute on function public.my_referral() from public, anon;
revoke execute on function public.claim_referral(text) from public, anon;
grant execute on function public.my_referral() to authenticated;
grant execute on function public.claim_referral(text) to authenticated;
grant execute on function public.referral_info(text) to anon, authenticated;

-- لوحة التحكم: آخر الدعوات
create function public.admin_referrals(p_limit int default 100)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public.admin_guard();
  return jsonb_build_object(
    'total', (select count(*) from public.referrals),
    'week', (select count(*) from public.referrals where created_at > now() - interval '7 days'),
    'inviters', (select count(distinct inviter_id) from public.referrals),
    'top', coalesce((
      select jsonb_agg(t) from (
        select r.inviter_id as id, iu.email, count(*) as friends
        from public.referrals r join auth.users iu on iu.id = r.inviter_id
        group by r.inviter_id, iu.email order by count(*) desc limit 5) t), '[]'::jsonb),
    'items', coalesce((
      select jsonb_agg(t order by t.created_at desc) from (
        select r.id, r.created_at, r.code, r.friend_days, r.inviter_days,
          r.inviter_id, iu.email as inviter_email, r.friend_id, fu.email as friend_email
        from public.referrals r
        left join auth.users iu on iu.id = r.inviter_id
        join auth.users fu on fu.id = r.friend_id
        order by r.created_at desc limit least(greatest(p_limit, 1), 500)) t), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.admin_referrals(int) from public, anon;
grant execute on function public.admin_referrals(int) to authenticated;
