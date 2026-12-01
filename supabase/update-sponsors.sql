-- ANIMAUX'26 update: add the 24 sponsors from the "Our partners in crime" poster. Safe to run more than once.
-- Registrations are not touched. Sponsors you added yourself in Admin are kept.
insert into public.sponsors (id, name, tier, logo_url, website, visible, sort_order) values
  ('5b000000-0000-4000-8000-000000000001', 'Brand Flow', 'Powered by', '/sponsors/brand-flow.png', '', true, 1),
  ('5b000000-0000-4000-8000-000000000002', 'Wear Me Outt', 'Associate sponsor', '/sponsors/wear-me-outt.png', '', true, 2),
  ('5b000000-0000-4000-8000-000000000003', 'Friends of Fluff', 'Pet care partner', '/sponsors/friends-of-fluff.png', '', true, 3),
  ('5b000000-0000-4000-8000-000000000004', 'The ClimAct Initiative', 'Sustainability partner', '/sponsors/climact-initiative.png', '', true, 4),
  ('5b000000-0000-4000-8000-000000000005', 'Coastal Conservation Foundation', 'Conservation partner', '/sponsors/coastal-conservation-foundation.png', '', true, 5),
  ('5b000000-0000-4000-8000-000000000006', 'Marine Life of Mumbai', 'Conservation partner', '/sponsors/marine-life-of-mumbai.png', '', true, 6),
  ('5b000000-0000-4000-8000-000000000007', 'Cloud 9', 'Hydration sponsor', '/sponsors/cloud-9.jpg', '', true, 7),
  ('5b000000-0000-4000-8000-000000000008', 'Flavours by Reema', 'Food sponsor', '/sponsors/flavours-by-reema.png', '', true, 8),
  ('5b000000-0000-4000-8000-000000000009', 'Ubadar Meals', 'Food sponsor', '/sponsors/ubadar-meals.png', '', true, 9),
  ('5b000000-0000-4000-8000-000000000010', 'Anuragi’s Kitchen', 'Salad sponsor', '/sponsors/anuragis-kitchen.png', '', true, 10),
  ('5b000000-0000-4000-8000-000000000011', 'Ash Patisserie', 'Dessert sponsor', '/sponsors/ash-patisserie.png', '', true, 11),
  ('5b000000-0000-4000-8000-000000000012', 'Mad Over Donuts', 'Dessert sponsor', '/sponsors/mad-over-donuts.png', '', true, 12),
  ('5b000000-0000-4000-8000-000000000013', 'Plum', 'Skincare partner', '/sponsors/plum.png', '', true, 13),
  ('5b000000-0000-4000-8000-000000000014', 'Vidveda', 'Wellness partner', '/sponsors/vidveda.png', '', true, 14),
  ('5b000000-0000-4000-8000-000000000015', 'Tohfakari', 'Gifting sponsor', '/sponsors/tohfakari.png', '', true, 15),
  ('5b000000-0000-4000-8000-000000000016', 'Suna — The Olfactory Elixir', 'Gifting sponsor', '/sponsors/suna.png', '', true, 16),
  ('5b000000-0000-4000-8000-000000000017', 'Nextdoor Packaging', 'Packaging sponsor', '/sponsors/nextdoor-packaging.png', '', true, 17),
  ('5b000000-0000-4000-8000-000000000018', 'Twixy', 'Beverage partner', '/sponsors/twixy.png', '', true, 18),
  ('5b000000-0000-4000-8000-000000000019', 'Gina Drinks', 'Refreshment partner', '/sponsors/gina-drinks.png', '', true, 19),
  ('5b000000-0000-4000-8000-000000000020', 'Green Gainz', 'Healthy protein snacking partner', '/sponsors/green-gainz.png', '', true, 20),
  ('5b000000-0000-4000-8000-000000000021', 'Shadani', 'Mouth freshener partner', '/sponsors/shadani.png', '', true, 21),
  ('5b000000-0000-4000-8000-000000000022', 'Milau', 'Personal care partner', '/sponsors/milau.png', '', true, 22),
  ('5b000000-0000-4000-8000-000000000023', 'Osmo', 'Charm partner', '/sponsors/osmo.png', '', true, 23),
  ('5b000000-0000-4000-8000-000000000024', 'Crochet by K', 'Crochet partner', '/sponsors/crochet-by-k.png', '', true, 24)
on conflict (id) do update set name = excluded.name, tier = excluded.tier, logo_url = excluded.logo_url, visible = true, sort_order = excluded.sort_order;

select count(*) as sponsors from public.sponsors where visible;
