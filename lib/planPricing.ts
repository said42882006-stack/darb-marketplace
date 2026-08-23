import { prisma } from "@/lib/prisma";
import { PLANS, SHOP_PLAN, SINGLE_LISTING_PRICE_OMR, Plan } from "@/lib/constants";

export const PRICEABLE_IDS = ["basic", "pro", "unlimited", "shop", "single_listing"] as const;
export type PriceableId = (typeof PRICEABLE_IDS)[number];

// Plan *shape* (name, features, limits) stays in lib/constants.ts as code —
// only price is admin-editable, overlaid from the DB at read time. A short
// in-memory cache keeps the hot paths (the public pricing page, checkout)
// from hitting the DB on every request; the admin route clears it the
// instant a price is saved so the change is live on the very next request.
let cache: { at: number; rows: Map<string, { monthlyPriceOMR: number; yearlyPriceOMR: number | null }> } | null = null;
const CACHE_MS = 30_000;

async function getPricingMap() {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.rows;
  const rows = await prisma.planPricing.findMany();
  const map = new Map(rows.map((r) => [r.id, { monthlyPriceOMR: r.monthlyPriceOMR, yearlyPriceOMR: r.yearlyPriceOMR }]));
  cache = { at: Date.now(), rows: map };
  return map;
}

export function invalidatePricingCache() {
  cache = null;
}

export async function getPlansWithPricing(): Promise<Plan[]> {
  const map = await getPricingMap();
  return PLANS.map((p) => {
    const override = map.get(p.id);
    return override ? { ...p, monthlyPriceOMR: override.monthlyPriceOMR, yearlyPriceOMR: override.yearlyPriceOMR ?? p.yearlyPriceOMR } : p;
  });
}

export async function getShopPlanWithPricing() {
  const map = await getPricingMap();
  const override = map.get(SHOP_PLAN.id);
  return override
    ? { ...SHOP_PLAN, monthlyPriceOMR: override.monthlyPriceOMR, yearlyPriceOMR: override.yearlyPriceOMR ?? SHOP_PLAN.yearlyPriceOMR }
    : SHOP_PLAN;
}

export async function getSingleListingPriceOMR(): Promise<number> {
  const map = await getPricingMap();
  return map.get("single_listing")?.monthlyPriceOMR ?? SINGLE_LISTING_PRICE_OMR;
}
