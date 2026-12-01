update public.events
set capacity = null,
    registration_open = true,
    deadline = '2026-12-02T23:59:00+05:30',
    extra_questions = coalesce((select jsonb_agg(q - 'limitPerOption') from jsonb_array_elements(extra_questions) q), '[]'::jsonb)
where tier = 'main';

update public.festival_settings set data = jsonb_set(data, '{registrationsOpen}', 'true'::jsonb) where id = 1;

select name, capacity, deadline, registration_open from public.events where tier = 'main' order by sort_order;
