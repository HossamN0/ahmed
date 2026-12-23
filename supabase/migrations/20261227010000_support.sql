-- صفحة السياسات والدعم: سياسة الاسترداد، الأسئلة الشائعة، ونموذج تواصل
alter table public.legal_pages drop constraint legal_pages_slug_check;
alter table public.legal_pages add constraint legal_pages_slug_check check (slug in ('terms', 'privacy', 'refund'));

insert into public.legal_pages (slug, title, intro, updated_on, sections) values ('refund', 'سياسة الاسترداد والإلغاء',
  'عايزين تكون مرتاح مع اشتراكك في فانوس. هنا هتلاقي إزاي تلغي، وإمتى تقدر تسترد فلوسك.',
  current_date,
  $j$[
    {"title": "الفترة التجريبية", "body": "لو بدأت فترة تجريبية مجانية، تقدر تلغي في أي وقت قبل ما تخلص ومش هيتخصم منك أي مبلغ."},
    {"title": "إلغاء التجديد", "body": "تقدر توقف التجديد التلقائي من صفحة الاشتراك والحساب في أي وقت. اشتراكك هيفضل شغال لحد آخر المدة اللي دفعتها."},
    {"title": "طلب استرداد", "body": "لو اتخصم منك اشتراك جديد ومااستخدمتش المنصة، تقدر تطلب استرداد خلال ٧ أيام من تاريخ الدفع عن طريق نموذج الدعم."},
    {"title": "الحالات اللي مش بنسترد فيها", "body": "مش بنسترد المبالغ عن مدة اتستخدمت بالفعل، أو بعد ٧ أيام من الدفع، إلا لو فيه خطأ في الخصم من ناحيتنا."},
    {"title": "مدة الاسترداد", "body": "لما الطلب يتقبل، المبلغ بيرجع لنفس وسيلة الدفع خلال ٥ لـ ١٤ يوم عمل حسب البنك."},
    {"title": "اشتراكات الحضانات", "body": "اشتراكات الحضانات والمدارس ليها اتفاق خاص، وطلبات الاسترداد بتتراجع مع فريقنا مباشرة."}
  ]$j$::jsonb)
on conflict (slug) do nothing;

-- رسايل الدعم
create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  topic text not null check (char_length(topic) between 1 and 60),
  message text not null check (char_length(btrim(message)) between 10 and 2000),
  status text not null default 'open' check (status in ('open', 'closed')),
  admin_note text not null default '' check (char_length(admin_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index support_tickets_created on public.support_tickets (created_at desc);
create index support_tickets_user on public.support_tickets (user_id);
alter table public.support_tickets enable row level security;
revoke all on public.support_tickets from anon, authenticated;
-- صاحب الرسالة يشوف رسايله، والأدمن يشوف ويقفل
create policy "own read" on public.support_tickets for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "admin update" on public.support_tickets for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant select (id, user_id, name, email, topic, message, status, created_at, updated_at, admin_note) on public.support_tickets to authenticated;
grant update (status, admin_note) on public.support_tickets to authenticated;
create trigger admin_log after update on public.support_tickets for each row execute function public.log_admin_change();

create function public.submit_ticket(p_name text, p_email text, p_topic text, p_message text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  em text := lower(btrim(coalesce(p_email, '')));
  id uuid;
begin
  -- حدود ضد الإزعاج: ٥ رسايل في اليوم لنفس الإيميل أو الحساب، و٣٠٠ في اليوم للكل
  if (select count(*) from public.support_tickets t where t.created_at > now() - interval '1 day'
      and (lower(t.email) = em or (me is not null and t.user_id = me))) >= 5 then
    raise exception 'بعت رسايل كتير النهارده، هنرد عليك قريب' using hint = 'too_many';
  end if;
  if (select count(*) from public.support_tickets t where t.created_at > now() - interval '1 day') >= 300 then
    raise exception 'الدعم مشغول دلوقتي، جرّب بعد شوية' using hint = 'busy';
  end if;
  insert into public.support_tickets (user_id, name, email, topic, message)
  values (me, btrim(p_name), em, btrim(p_topic), btrim(p_message))
  returning support_tickets.id into id;
  return id;
exception when check_violation then
  raise exception 'اتأكد من البيانات' using hint = 'invalid';
end;
$$;
revoke execute on function public.submit_ticket(text, text, text, text) from public;
grant execute on function public.submit_ticket(text, text, text, text) to anon, authenticated;

insert into public.site_blocks (key, value) values ('support', $j${
  "hub_title": "السياسات والدعم",
  "hub_subtitle": "كل اللي محتاج تعرفه عن فانوس، وإحنا هنا لو احتجت مساعدة",
  "tabs": [
    {"to": "/terms", "label": "الشروط والأحكام", "icon": "📜"},
    {"to": "/privacy", "label": "سياسة الخصوصية", "icon": "🔒"},
    {"to": "/refund", "label": "الاسترداد والإلغاء", "icon": "💸"},
    {"to": "/support", "label": "الدعم والمساعدة", "icon": "💬"}
  ],
  "faq_title": "الأسئلة الشائعة",
  "faq_search": "دوّر في الأسئلة",
  "faq_empty": "مالقيناش سؤال زي ده — ابعت لنا من النموذج",
  "faq": [
    {"q": "فانوس مناسب لأي سن؟", "a": "فانوس معمول للأطفال من ٣ لـ ٨ سنين، وكل درس أو لعبة مكتوب عليها السن المناسب."},
    {"q": "أقدر أضيف كام طفل على حسابي؟", "a": "حساب ولي الأمر بياخد لحد ٣ أطفال، وكل طفل ليه ملفه ونجومه وتقريره لوحده."},
    {"q": "إزاي أحدد وقت الشاشة لطفلي؟", "a": "من منطقة ولي الأمر ← الإعدادات، تقدر تحدد دقايق كل يوم لكل طفل، ووقت النوم، وتقفل الألعاب في أيام الدراسة."},
    {"q": "نسيت الرقم السري لولي الأمر، أعمل إيه؟", "a": "دوس على \"نسيت الرقم السري؟\" واكتب كلمة مرور حسابك، والرقم هيتشال وتقدر تعمل رقم جديد."},
    {"q": "عندي حضانة، أقدر أستخدم فانوس؟", "a": "أيوه! سجّل كحضانة وهتقدر تعمل لحد ١٠ فصول و١٢٠ طالب، وتبعت مهام وتشوف تقارير كل فصل."},
    {"q": "إزاي ألغي الاشتراك؟", "a": "من صفحة الاشتراك والحساب، دوس على إلغاء التجديد. اشتراكك هيفضل شغال لحد آخر المدة."},
    {"q": "هل بيانات طفلي في أمان؟", "a": "أيوه، مش بنطلب أي بيانات شخصية عن الطفل غير اسمه وسنه، ومحدش يقدر يشوف تقاريره غيرك."},
    {"q": "أوراق العمل بتتطبع إزاي؟", "a": "افتح الورقة ودوس \"اطبع الورقة\". هي مقاس A4 ومعمولة تتطبع أبيض وأسود."}
  ],
  "channels_title": "طرق التواصل",
  "channels": [
    {"icon": "📝", "title": "نموذج الدعم", "value": "بنرد خلال يوم عمل", "href": "#support-form"}
  ],
  "hours": "بنرد من الأحد للخميس، من ٩ الصبح لـ ٥ العصر",
  "form_title": "ابعت لنا رسالة",
  "form_name": "الاسم",
  "form_email": "الإيميل",
  "form_topic": "الموضوع",
  "form_message": "رسالتك",
  "form_message_ph": "اكتب مشكلتك أو سؤالك بالتفصيل",
  "form_send": "إرسال الرسالة",
  "form_sent_title": "وصلتنا رسالتك!",
  "form_sent_body": "هنرد عليك على الإيميل في أقرب وقت",
  "form_another": "رسالة تانية",
  "topics": ["سؤال عام", "الاشتراك والدفع", "طلب استرداد", "مشكلة تقنية", "حساب الحضانة", "اقتراح"],
  "mine_title": "رسايلك السابقة",
  "status_open": "مفتوحة",
  "status_closed": "اتردّ عليها",
  "reply": "رد الدعم"
}$j$::jsonb)
on conflict (key) do nothing;

-- لينك الدعم في منطقة ولي الأمر والحضانة
update public.site_blocks set value = jsonb_set(value, '{nav}', (
  select jsonb_agg(e) from (
    select e, o from jsonb_array_elements(value -> 'nav') with ordinality as x(e, o)
    union all select '{"to": "/worksheets", "label": "أوراق العمل", "icon": "🖨️"}'::jsonb,
      coalesce((select o from jsonb_array_elements(value -> 'nav') with ordinality as y(e, o) where y.e ->> 'to' = '/account'), 99) - 0.6
    union all select '{"to": "/support", "label": "الدعم والمساعدة", "icon": "💬"}'::jsonb,
      coalesce((select o from jsonb_array_elements(value -> 'nav') with ordinality as y(e, o) where y.e ->> 'to' = '/account'), 99) - 0.5
    order by o
  ) z
)) where key in ('parent', 'school') and not (value -> 'nav') @> '[{"to": "/support"}]';
