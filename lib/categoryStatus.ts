import { prisma } from "@/lib/prisma";

// A short in-memory cache of every currently-disabled (category, country)
// pair, same convention as lib/planPricing.ts — cheap to keep warm since
// this is read on every listing browse/post, and the admin route clears it
// immediately on any toggle.
let cache: { at: number; keys: Set<string> } | null = null;
const CACHE_MS = 30_000;
const key = (category: string, country: string) => `${category}|${country}`;

async function getDisabledKeys(): Promise<Set<string>> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.keys;
  const rows = await prisma.disabledCategory.findMany();
  const keys = new Set(rows.map((r) => key(r.category, r.country)));
  cache = { at: Date.now(), keys };
  return keys;
}

export function invalidateCategoryStatusCache() {
  cache = null;
}

export async function isCategoryDisabled(category: string, country: string): Promise<boolean> {
  const keys = await getDisabledKeys();
  return keys.has(key(category, country));
}

// Every disabled category id for one country — what the home page / category
// grid actually needs to filter its list against.
export async function getDisabledCategoriesForCountry(country: string): Promise<string[]> {
  const keys = await getDisabledKeys();
  const out: string[] = [];
  for (const k of keys) {
    const [category, kCountry] = k.split("|");
    if (kCountry === country) out.push(category);
  }
  return out;
}
