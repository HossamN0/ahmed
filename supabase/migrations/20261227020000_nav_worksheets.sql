-- لينك أوراق العمل في القايمة اللي فوق
update public.site_blocks set value = jsonb_set(value, '{header}', (value -> 'header') || '[{"to": "/worksheets", "label": "أوراق العمل"}]'::jsonb)
where key = 'nav' and not (value -> 'header') @> '[{"to": "/worksheets"}]';
