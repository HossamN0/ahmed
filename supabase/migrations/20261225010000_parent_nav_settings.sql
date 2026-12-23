-- لينك "إعدادات ولي الأمر" في القايمة الجانبية (قبل الاشتراك والحساب)
update public.site_blocks
set value = jsonb_set(value, '{nav}', (
  select jsonb_agg(e order by o) from (
    select e, o from jsonb_array_elements(value -> 'nav') with ordinality as t(e, o)
    union all
    select '{"to": "/parent/settings", "label": "إعدادات ولي الأمر", "icon": "⚙️"}'::jsonb, 3.5
  ) x
))
where key = 'parent' and not (value -> 'nav') @> '[{"to": "/parent/settings"}]';
