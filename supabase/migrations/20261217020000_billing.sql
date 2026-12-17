-- الخطط والاشتراك والتجربة المجانية

create table public.plans (
  slug text primary key,
  title text not null,           -- شهري / سنوي
  full_title text not null,      -- الخطة السنوية
  price int not null check (price >= 0),
  currency text not null default 'جنيه',
  period text not null check (period in ('month', 'year')),
  period_label text not null,    -- شهر / سنة
  icon text not null,
  note text,                     -- اشتراك شهري مرن
  equivalent text,               -- يعادل ٧٥ جنيها شهريا
  badge text,                    -- الأكثر توفيرًا
  tagline text,                  -- أفضل قيمة لعائلتك
  highlighted boolean not null default false,
  trial_days int not null default 7 check (trial_days between 0 and 30),
  sort int not null default 0
);

alter table public.plans enable row level security;
create policy "public read" on public.plans for select to anon, authenticated using (true);
revoke insert, update, delete, truncate on public.plans from anon, authenticated;

-- الاشتراك: نوع الخطة + فترة التجربة + "إلغاء عند نهاية الفترة"
alter table public.subscriptions drop constraint subscriptions_status_check;
alter table public.subscriptions
  add constraint subscriptions_status_check check (status in ('trialing', 'active', 'canceled', 'expired')),
  add column plan text references public.plans (slug),
  add column cancel_at_period_end boolean not null default false;

-- كل حساب ليه تجربة مجانية واحدة بس، حتى لو لغى
create table public.trial_claims (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan text not null references public.plans (slug),
  started_at timestamptz not null default now()
);
alter table public.trial_claims enable row level security;
create policy "own trial" on public.trial_claims for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete, truncate on public.trial_claims from anon, authenticated;

create or replace function public.is_subscriber()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.subscriptions s
    where s.user_id = (select auth.uid())
      and s.status in ('trialing', 'active')
      and s.current_period_end > now()
  );
$$;

-- بدء التجربة: لازم حساب حقيقي، ومرة واحدة بس، ومن غير اشتراك شغال
create function public.start_trial(p_plan text)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  days int;
  ends timestamptz;
begin
  if uid is null or coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, true) then
    raise exception 'لازم تسجّل بحساب الأول' using errcode = 'P0001', hint = 'login_required';
  end if;
  select trial_days into days from public.plans where slug = p_plan;
  if days is null then
    raise exception 'الخطة دي مش موجودة' using errcode = 'P0001', hint = 'unknown_plan';
  end if;
  if (select public.is_subscriber()) then
    raise exception 'عندك اشتراك شغال بالفعل' using errcode = 'P0001', hint = 'already_subscribed';
  end if;
  if exists (select 1 from public.trial_claims where user_id = uid) then
    raise exception 'استخدمت التجربة المجانية قبل كده' using errcode = 'P0001', hint = 'trial_used';
  end if;

  ends := now() + make_interval(days => days);
  insert into public.trial_claims (user_id, plan) values (uid, p_plan);
  insert into public.subscriptions (user_id, status, current_period_end, plan, cancel_at_period_end)
  values (uid, 'trialing', ends, p_plan, false)
  on conflict (user_id) do update
    set status = 'trialing', current_period_end = ends, plan = p_plan, cancel_at_period_end = false;
  return ends;
end;
$$;

-- إلغاء/رجوع عن الإلغاء: الاشتراك بيفضل شغال لحد آخر الفترة
create function public.set_cancel_at_period_end(p_cancel boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.subscriptions
    set cancel_at_period_end = p_cancel
    where user_id = (select auth.uid()) and status in ('trialing', 'active');
  if not found then
    raise exception 'مفيش اشتراك شغال' using errcode = 'P0001', hint = 'no_subscription';
  end if;
end;
$$;

revoke execute on function public.start_trial(text) from public, anon;
revoke execute on function public.set_cancel_at_period_end(boolean) from public, anon;
grant execute on function public.start_trial(text) to authenticated;
grant execute on function public.set_cancel_at_period_end(boolean) to authenticated;
