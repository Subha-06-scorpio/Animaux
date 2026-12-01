-- ANIMAUX'26 update: The Last Trace — 6 teams per slot (12 in total). Registrations are not touched. Safe to run more than once.
update public.events
set capacity = 12,
    registration_open = true,
    extra_questions = jsonb_set(extra_questions, '{0,limitPerOption}', '6'::jsonb),
    rules = replace(rules::text, '4 teams per slot (8 teams in total)', '6 teams per slot (12 teams in total)')::jsonb
where slug = 'the-last-trace';

update public.faqs
set answer = replace(answer, '4 teams in each of the two slots', '6 teams in each of the two slots')
where id = 'fa000000-0000-4000-8000-000000000005';

select name, capacity, extra_questions->0->>'limitPerOption' as per_slot from public.events where slug = 'the-last-trace';
