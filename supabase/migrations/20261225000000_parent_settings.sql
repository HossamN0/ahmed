-- إعدادات ولي الأمر: وقت النوم، الألعاب في أيام الدراسة، الأصوات، التنبيهات، والرقم السري
create table public.parent_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  bedtime_on boolean not null default false,
  bedtime time not null default '20:00',
  wake_time time not null default '06:00',
  hide_games_school boolean not null default false,
  click_sounds boolean not null default true,
  volume int not null default 80 check (volume between 0 and 100),
  weekly_report boolean not null default true,
  renew_alert boolean not null default true,
  time_alert boolean not null default true,
  pin_hash text,
  pin_for_parent boolean not null default true,
  pin_for_payment boolean not null default true,
  pin_fails int not null default 0,
  pin_locked_until timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.parent_settings enable row level security;
create policy "own settings read" on public.parent_settings for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.parent_settings from anon, authenticated;
-- الرقم السري نفسه (حتى مشفّر) مش بيتقري من برّه
grant select (user_id, bedtime_on, bedtime, wake_time, hide_games_school, click_sounds, volume, weekly_report, renew_alert,
              time_alert, pin_for_parent, pin_for_payment, updated_at) on public.parent_settings to authenticated;

-- الإعدادات + هل فيه رقم سري (من غير الرقم)
create function public.my_settings()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select to_jsonb(s) - 'pin_hash' - 'pin_fails' - 'pin_locked_until' - 'user_id' || jsonb_build_object('has_pin', s.pin_hash is not null)
     from public.parent_settings s where s.user_id = (select auth.uid())),
    jsonb_build_object('bedtime_on', false, 'bedtime', '20:00:00', 'wake_time', '06:00:00', 'hide_games_school', false,
      'click_sounds', true, 'volume', 80, 'weekly_report', true, 'renew_alert', true, 'time_alert', true,
      'pin_for_parent', true, 'pin_for_payment', true, 'has_pin', false)
  )
$$;
revoke execute on function public.my_settings() from public, anon;
grant execute on function public.my_settings() to authenticated;

-- حفظ الإعدادات (كل الخانات ماعدا الرقم السري)
create function public.save_settings(p jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
begin
  if me is null or coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, true) then
    raise exception 'لازم تكون مسجّل بحساب حقيقي' using hint = 'login_required';
  end if;
  insert into public.parent_settings (user_id) values (me) on conflict do nothing;
  update public.parent_settings set
    bedtime_on = coalesce((p ->> 'bedtime_on')::boolean, bedtime_on),
    bedtime = coalesce((p ->> 'bedtime')::time, bedtime),
    wake_time = coalesce((p ->> 'wake_time')::time, wake_time),
    hide_games_school = coalesce((p ->> 'hide_games_school')::boolean, hide_games_school),
    click_sounds = coalesce((p ->> 'click_sounds')::boolean, click_sounds),
    volume = least(greatest(coalesce((p ->> 'volume')::int, volume), 0), 100),
    weekly_report = coalesce((p ->> 'weekly_report')::boolean, weekly_report),
    renew_alert = coalesce((p ->> 'renew_alert')::boolean, renew_alert),
    time_alert = coalesce((p ->> 'time_alert')::boolean, time_alert),
    pin_for_parent = coalesce((p ->> 'pin_for_parent')::boolean, pin_for_parent),
    pin_for_payment = coalesce((p ->> 'pin_for_payment')::boolean, pin_for_payment),
    updated_at = now()
  where user_id = me;
end;
$$;
revoke execute on function public.save_settings(jsonb) from public, anon;
grant execute on function public.save_settings(jsonb) to authenticated;

-- التأكد من الرقم السري: بعد ٥ محاولات غلط بيتقفل ٥ دقايق
create function public.check_pin(p_pin text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  s public.parent_settings;
begin
  select * into s from public.parent_settings where user_id = me for update;
  if not found or s.pin_hash is null then
    return 'no_pin';
  end if;
  if s.pin_locked_until is not null and s.pin_locked_until > now() then
    return 'locked';
  end if;
  if s.pin_hash = extensions.crypt(coalesce(p_pin, ''), s.pin_hash) then
    update public.parent_settings set pin_fails = 0, pin_locked_until = null where user_id = me;
    return 'ok';
  end if;
  update public.parent_settings
    set pin_fails = s.pin_fails + 1,
        pin_locked_until = case when s.pin_fails + 1 >= 5 then now() + interval '5 minutes' end
    where user_id = me;
  return case when s.pin_fails + 1 >= 5 then 'locked' else 'wrong' end;
end;
$$;
revoke execute on function public.check_pin(text) from public, anon;
grant execute on function public.check_pin(text) to authenticated;

-- تعيين/تغيير/شيل الرقم السري: لو فيه رقم قديم لازم يتكتب صح، أو كلمة مرور الحساب بتتأكد في الموقع قبلها
create function public.set_pin(p_old text, p_new text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  s public.parent_settings;
  r text;
begin
  if me is null or coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, true) then
    raise exception 'لازم تكون مسجّل بحساب حقيقي' using hint = 'login_required';
  end if;
  if p_new is not null and p_new !~ '^[0-9]{4}$' then
    return 'bad_pin';
  end if;
  insert into public.parent_settings (user_id) values (me) on conflict do nothing;
  select * into s from public.parent_settings where user_id = me;
  if s.pin_hash is not null then
    r := public.check_pin(p_old);
    if r <> 'ok' then
      return r;
    end if;
  end if;
  update public.parent_settings
    set pin_hash = case when p_new is null then null else extensions.crypt(p_new, extensions.gen_salt('bf')) end,
        pin_fails = 0, pin_locked_until = null, updated_at = now()
    where user_id = me;
  return 'ok';
end;
$$;
revoke execute on function public.set_pin(text, text) from public, anon;
grant execute on function public.set_pin(text, text) to authenticated;

-- نصوص صفحة الإعدادات وقفل الشاشة
insert into public.site_blocks (key, value) values ('settings', $j${
  "title": "إعدادات ولي الأمر ووقت الشاشة",
  "subtitle": "حدّد وقت الشاشة لكل طفل، وتحكّم في الأصوات والتنبيهات والأمان",
  "screen_title": "وقت الشاشة لكل طفل",
  "limit_on": "تفعيل الحد",
  "per_day": "{n} دقيقة يوميًا",
  "no_limit": "من غير حد",
  "min_label": "١٥ دقيقة",
  "max_label": "٣ ساعات",
  "bedtime_on": "إيقاف المحتوى وقت النوم",
  "bedtime": "من الساعة",
  "wake_time": "لحد الساعة",
  "content_title": "التحكم في المحتوى",
  "hide_games_school": "إخفاء الألعاب في أيام الدراسة (الأحد للخميس)",
  "sound_title": "الأصوات والتنبيهات",
  "click_sounds": "أصوات الضغط على الأزرار",
  "volume": "مستوى صوت المحتوى",
  "weekly_report": "التقرير الأسبوعي لتقدّم الأطفال على الإيميل",
  "renew_alert": "تنبيه قبل تجديد الاشتراك",
  "time_alert": "تنبيه للطفل قبل ما وقته يخلص بـ ٥ دقايق",
  "pin_title": "الأمان والرقم السري",
  "pin_label": "الرقم السري لمنطقة ولي الأمر (٤ أرقام)",
  "pin_set": "تعيين رقم سري",
  "pin_change": "تغيير الرقم السري",
  "pin_remove": "شيل الرقم السري",
  "pin_for_parent": "طلب الرقم السري عند دخول منطقة ولي الأمر",
  "pin_for_payment": "طلب الرقم السري قبل أي عملية دفع",
  "pin_old": "الرقم السري الحالي",
  "pin_new": "الرقم السري الجديد",
  "pin_confirm": "اكتبه تاني",
  "pin_mismatch": "الرقمين مش زي بعض",
  "pin_wrong": "الرقم السري غلط",
  "pin_locked": "محاولات كتير غلط — استنى ٥ دقايق",
  "pin_saved": "اتحفظ الرقم السري",
  "pin_enter": "اكتب الرقم السري لولي الأمر",
  "pin_forgot": "نسيت الرقم السري؟ ادخل بكلمة مرور الحساب",
  "password_label": "كلمة مرور الحساب",
  "save": "حفظ الإعدادات",
  "cancel": "إلغاء التعديلات",
  "saved": "اتحفظت الإعدادات ✓",
  "apply_note": "الإعدادات بتتطبق فورًا بعد الحفظ",
  "guard_time_title": "خلص وقتك النهارده!",
  "guard_time_body": "برافو يا {name}، اتعلمت كتير النهارده. نكمّل بكرة إن شاء الله 🌙",
  "guard_bed_title": "وقت النوم يا {name}",
  "guard_bed_body": "الفانوس كمان هينام دلوقتي. تصبح على خير ✨",
  "guard_games_title": "الألعاب بتفتح في الإجازة",
  "guard_games_body": "النهارده يوم دراسة: جرّب درس أو قصة حلوة بدل اللعب",
  "guard_learn": "روح للتعلّم",
  "guard_parent": "ولي الأمر: زوّد ١٥ دقيقة",
  "guard_switch": "غيّر الطفل",
  "warn_5": "باقي ٥ دقايق في وقتك النهارده ⏰"
}$j$::jsonb)
on conflict (key) do nothing;

-- نسيت الرقم السري: ولي الأمر يدخل بكلمة مرور الحساب الأول (الجلسة لازم تكون اتعملت بكلمة المرور من أقل من ٥ دقايق)
create function public.reset_pin_with_password()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  fresh boolean;
begin
  select exists (
    select 1 from jsonb_array_elements(coalesce((select auth.jwt()) -> 'amr', '[]'::jsonb)) a
    where a ->> 'method' = 'password' and (a ->> 'timestamp')::bigint > extract(epoch from now()) - 300
  ) into fresh;
  if me is null or not fresh then
    return 'reauth';
  end if;
  update public.parent_settings set pin_hash = null, pin_fails = 0, pin_locked_until = null, updated_at = now() where user_id = me;
  return 'ok';
end;
$$;
revoke execute on function public.reset_pin_with_password() from public, anon;
grant execute on function public.reset_pin_with_password() to authenticated;
