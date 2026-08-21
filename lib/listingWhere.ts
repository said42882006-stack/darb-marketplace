import { CATEGORY_ATTRIBUTES } from "./categoryAttributes";

// Select-type keys and number-range keys per category (mirrors the mobile app's
// lib/carData.ts + lib/categoryFields.ts). Only key names are needed here — the
// option lists themselves are UI-only and don't affect filtering/storage.
export const CATEGORY_SELECT_KEYS: Record<string, string[]> = {
  cars: ["listing_type", "rental_period", "vehicle_type", "condition", "make", "model", "year", "import_spec", "transmission", "cylinders", "exterior_color", "interior_color"],
  real_estate: ["listing_type", "rental_period", "property_type", "bedrooms", "bathrooms", "beds", "furnished"],
  land: ["listing_type", "rental_period", "land_type", "street_facing"],
  chalets: ["rental_period", "bedrooms", "bathrooms", "beds", "pool"],
  resorts: ["rental_period", "rating", "meal_plan", "bedrooms", "bathrooms", "beds"],
  hotels: ["rental_period", "rating", "room_type", "bedrooms", "bathrooms", "beds"],
  bikes: ["listing_type", "rental_period", "bike_type", "brand", "engine_cc"],
  boats: ["listing_type", "rental_period", "boat_type", "engine_type"],
  mandoob: ["service_scope", "available_from", "available_to", "availability", "from_region", "from_city", "to_region", "to_city"],
  transport: ["vehicle_type", "availability"],
  cranes: ["crane_type"],
  heavy_equipment: ["listing_type", "rental_period", "rate_unit", "equipment_type", "brand", "condition"],
  caravan: ["listing_type", "rental_period", "caravan_size"],
};
export const CATEGORY_RANGE_KEYS: Record<string, string[]> = {
  cars: ["mileage"],
  real_estate: ["area"],
  land: ["area"],
  chalets: ["capacity"],
  resorts: ["capacity"],
  bikes: ["year"],
  boats: ["length", "capacity"],
  transport: ["capacity_tons"],
  cranes: ["capacity_tons"],
  caravan: ["sleeps"],
};
// Multi-select keys (stored as a JSON array on the listing, e.g. amenities) — a
// listing matches only if it contains every value the visitor selected.
export const CATEGORY_MULTI_KEYS: Record<string, string[]> = {
  real_estate: ["amenities"],
  chalets: ["amenities"],
  resorts: ["amenities"],
  hotels: ["amenities"],
  land: ["utilities"],
  mandoob: ["additional_cities"],
};

/**
 * Builds a Prisma `where` clause for listing search/filter, given a category
 * and a flat map of filter params (from URLSearchParams or Next's searchParams).
 * Used by both the mobile-facing GET /api/listings route and the website's
 * own category page, so the two never drift out of sync.
 */
export function buildListingWhere(
  category: string | undefined,
  params: { get(key: string): string | null | undefined },
  extra?: { q?: string; min?: string; max?: string }
): any {
  const where: any = {
    AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }],
  };
  if (category) where.category = category;

  const q = extra?.q ?? params.get("q") ?? undefined;
  if (q) {
    where.AND.push({
      OR: [
        { title: { contains: q } },
        { description: { contains: q } },
        { location: { contains: q } },
        { fromPlace: { contains: q } },
        { toPlace: { contains: q } },
      ],
    });
  }

  const min = extra?.min ?? params.get("min");
  const max = extra?.max ?? params.get("max");
  if (min || max) {
    where.price = {};
    if (min) where.price.gte = Number(min);
    if (max) where.price.lte = Number(max);
  }

  const region = params.get("region");
  const cityFilter = params.get("city");
  if (region) where.AND.push({ attributes: { path: ["region"], equals: region } });
  if (cityFilter) where.AND.push({ attributes: { path: ["city"], equals: cityFilter } });

  const selectKeys = category ? CATEGORY_SELECT_KEYS[category] : undefined;
  if (selectKeys) {
    for (const key of selectKeys) {
      const value = params.get(key);
      if (value) where.AND.push({ attributes: { path: [key], equals: value } });
    }
    const rangeKeys = category ? CATEGORY_RANGE_KEYS[category] ?? [] : [];
    for (const key of rangeKeys) {
      const rMin = params.get(`${key}_min`);
      const rMax = params.get(`${key}_max`);
      if (rMin) where.AND.push({ attributes: { path: [key], gte: Number(rMin) } });
      if (rMax) where.AND.push({ attributes: { path: [key], lte: Number(rMax) } });
    }
    const multiKeys = category ? CATEGORY_MULTI_KEYS[category] ?? [] : [];
    for (const key of multiKeys) {
      const raw = params.get(key);
      if (raw) {
        for (const value of raw.split(",")) {
          where.AND.push({ attributes: { path: [key], array_contains: value } });
        }
      }
    }
  } else {
    const attrDef = category ? CATEGORY_ATTRIBUTES[category as keyof typeof CATEGORY_ATTRIBUTES] : undefined;
    if (attrDef) {
      const attrValue = params.get(attrDef.key);
      if (attrValue) {
        where.attributes = { path: [attrDef.key], equals: attrValue };
      }
    }
  }

  return where;
}
