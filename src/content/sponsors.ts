import type { Sponsor } from "@/lib/types";

/** ANIMAUX’26 sponsors, from the "Our partners in crime" poster (in poster order). Edit later in Admin → Sponsors. */
const sp = (n: number, name: string, tier: string, logoUrl: string): Sponsor => ({
  id: `5b000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
  name,
  tier,
  logoUrl,
  website: "",
  visible: true,
  sortOrder: n,
});

export const sponsorsSeed: Sponsor[] = [
  sp(1, "Brand Flow", "Powered by", "/sponsors/brand-flow.png"),
  sp(2, "Wear Me Outt", "Associate sponsor", "/sponsors/wear-me-outt.png"),
  sp(3, "Friends of Fluff", "Pet care partner", "/sponsors/friends-of-fluff.png"),
  sp(4, "The ClimAct Initiative", "Sustainability partner", "/sponsors/climact-initiative.png"),
  sp(5, "Coastal Conservation Foundation", "Conservation partner", "/sponsors/coastal-conservation-foundation.png"),
  sp(6, "Marine Life of Mumbai", "Conservation partner", "/sponsors/marine-life-of-mumbai.png"),
  sp(7, "Cloud 9", "Hydration sponsor", "/sponsors/cloud-9.jpg"),
  sp(8, "Flavours by Reema", "Food sponsor", "/sponsors/flavours-by-reema.png"),
  sp(9, "Ubadar Meals", "Food sponsor", "/sponsors/ubadar-meals.png"),
  sp(10, "Anuragi’s Kitchen", "Salad sponsor", "/sponsors/anuragis-kitchen.png"),
  sp(11, "Ash Patisserie", "Dessert sponsor", "/sponsors/ash-patisserie.png"),
  sp(12, "Mad Over Donuts", "Dessert sponsor", "/sponsors/mad-over-donuts.png"),
  sp(13, "Plum", "Skincare partner", "/sponsors/plum.png"),
  sp(14, "Vidveda", "Wellness partner", "/sponsors/vidveda.png"),
  sp(15, "Tohfakari", "Gifting sponsor", "/sponsors/tohfakari.png"),
  sp(16, "Suna — The Olfactory Elixir", "Gifting sponsor", "/sponsors/suna.png"),
  sp(17, "Nextdoor Packaging", "Packaging sponsor", "/sponsors/nextdoor-packaging.png"),
  sp(18, "Twixy", "Beverage partner", "/sponsors/twixy.png"),
  sp(19, "Gina Drinks", "Refreshment partner", "/sponsors/gina-drinks.png"),
  sp(20, "Green Gainz", "Healthy protein snacking partner", "/sponsors/green-gainz.png"),
  sp(21, "Shadani", "Mouth freshener partner", "/sponsors/shadani.png"),
  sp(22, "Milau", "Personal care partner", "/sponsors/milau.png"),
  sp(23, "Osmo", "Charm partner", "/sponsors/osmo.png"),
  sp(24, "Crochet by K", "Crochet partner", "/sponsors/crochet-by-k.png"),
];
