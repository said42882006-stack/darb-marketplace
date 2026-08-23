import { prisma } from "@/lib/prisma";
import { PLANS, SHOP_PLAN, SINGLE_LISTING_PRICE_OMR, Plan } from "@/lib/constants";
import { COUNTRY_PRICING } from "@/lib/countryPricing";

export const PRICEABLE_IDS = ["basic", "pro", "unlimited", "shop", "single_listing"] as const;
export type PriceableId = (typeof PRICEABLE_IDS)[number];

const SUPPORTED_COUNTRIES = Object.keys(COUNTRY_PRICING);

// Plan *shape* (name, features, limits) stays in lib/constants.ts as code —
// only price is admin-editable, and per country. A short in-memory cache
// keeps the hot paths (the public pricing page, checkout) from hitting the
// DB on every request; the admin route clears it immediately on any save so
// a change is live on the very next request.
let cache: { at: number; rows: Map<string, { monthlyPriceOMR: number; yearlyPriceOMR: number | null }> } | null = null;
const CACHE_MS = 30_000;
const rowKey = (planId: string, country: string) => `${planId}|${country}`;

async function getPricingMap() {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.rows;
  const rows = await prisma.planPricing.findMany();
  const map = new Map(rows.map((r) => [rowKey(r.planId, r.country), { monthlyPriceOMR: r.monthlyPriceOMR, yearlyPriceOMR: r.yearlyPriceOMR }]));
  cache = { at: Date.now(), rows: map };
  return map;
}

export function invalidatePricingCache() {
  cache = null;
}

// Resolves the real OMR price to charge for one plan in one country:
// 1. An explicit override for that exact (plan, country) — set from
//    /admin's "per-country" price editor — wins outright.
// 2. Otherwise, the base price (an "OM" override if one exists, else the
//    code default in lib/constants.ts) times that country's standing fair-
//    economic multiplier (lib/countryPricing.ts) — the same proportional
//    discount behavior the app always had, before any override existed.
async function resolveOMR(
  planId: string,
  country: string,
  codeDefaultMonthly: number,
  codeDefaultYearly: number | null
): Promise<{ monthlyPriceOMR: number; yearlyPriceOMR: number | null }> {
  const map = await getPricingMap();
  const exact = map.get(rowKey(planId, country));
  if (exact) return exact;

  const omOverride = map.get(rowKey(planId, "OM"));
  const baseMonthly = omOverride?.monthlyPriceOMR ?? codeDefaultMonthly;
  const baseYearly = omOverride ? omOverride.yearlyPriceOMR : codeDefaultYearly;
  const multiplier = (COUNTRY_PRICING[country] ?? COUNTRY_PRICING.OM).economicMultiplier;
  return {
    monthlyPriceOMR: Math.round(baseMonthly * multiplier * 1000) / 1000,
    yearlyPriceOMR: baseYearly !== null ? Math.round(baseYearly * multiplier * 1000) / 1000 : null,
  };
}

export async function getPlansWithPricing(country: string): Promise<Plan[]> {
  return Promise.all(
    PLANS.map(async (p) => {
      const price = await resolveOMR(p.id, country, p.monthlyPriceOMR, p.yearlyPriceOMR);
      return { ...p, monthlyPriceOMR: price.monthlyPriceOMR, yearlyPriceOMR: price.yearlyPriceOMR ?? p.yearlyPriceOMR };
    })
  );
}

export async function getShopPlanWithPricing(country: string) {
  const price = await resolveOMR(SHOP_PLAN.id, country, SHOP_PLAN.monthlyPriceOMR, SHOP_PLAN.yearlyPriceOMR);
  return { ...SHOP_PLAN, monthlyPriceOMR: price.monthlyPriceOMR, yearlyPriceOMR: price.yearlyPriceOMR ?? SHOP_PLAN.yearlyPriceOMR };
}

export async function getSingleListingPriceOMR(country: string): Promise<number> {
  const price = await resolveOMR("single_listing", country, SINGLE_LISTING_PRICE_OMR, null);
  return price.monthlyPriceOMR;
}

// Every plan × every supported country, resolved (override or computed
// default) plus whether it's an explicit override — what /admin's pricing
// matrix renders and edits. Cheap: one DB read (cached) plus pure in-memory
// math for all 5 × 10 cells.
export async function getAdminPricingMatrix() {
  const map = await getPricingMap();
  const planIds: { id: string; monthlyPriceOMR: number; yearlyPriceOMR: number | null }[] = [
    ...PLANS.map((p) => ({ id: p.id, monthlyPriceOMR: p.monthlyPriceOMR, yearlyPriceOMR: p.yearlyPriceOMR as number | null })),
    { id: SHOP_PLAN.id, monthlyPriceOMR: SHOP_PLAN.monthlyPriceOMR, yearlyPriceOMR: SHOP_PLAN.yearlyPriceOMR },
    { id: "single_listing", monthlyPriceOMR: SINGLE_LISTING_PRICE_OMR, yearlyPriceOMR: null },
  ];

  const out: { planId: string; country: string; monthlyPriceOMR: number; yearlyPriceOMR: number | null; isOverride: boolean }[] = [];
  for (const p of planIds) {
    for (const country of SUPPORTED_COUNTRIES) {
      const resolved = await resolveOMR(p.id, country, p.monthlyPriceOMR, p.yearlyPriceOMR);
      out.push({ planId: p.id, country, ...resolved, isOverride: map.has(rowKey(p.id, country)) });
    }
  }
  return out;
}
