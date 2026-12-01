-- ANIMAUX'26 update: keep registrations open through the fest day (until 4:00 PM on 2 December).
-- Shutter Safari keeps its own 3:00 PM closing time. Registrations are not touched. Safe to run more than once.
update public.events
set deadline = '2026-12-02T16:00:00+05:30', registration_open = true
where tier = 'main' and slug <> 'shutter-safari';

update public.events
set deadline = '2026-12-02T15:00:00+05:30', registration_open = true
where slug = 'shutter-safari';

update public.festival_settings
set data = jsonb_set(data, '{registrationsOpen}', 'true'::jsonb)
where id = 1;

-- Check: every main event should now show an open deadline on 2 December
select name, deadline, registration_open from public.events where tier = 'main' order by sort_order;
