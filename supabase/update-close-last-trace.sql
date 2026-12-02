-- ANIMAUX'26: stop registrations for The Last Trace. Existing registrations are kept.
update public.events set registration_open = false where slug = 'the-last-trace';
select name, registration_open from public.events where slug = 'the-last-trace';
