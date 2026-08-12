import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { FREE_LISTINGS_LIMIT, MAX_LISTING_IMAGES, LISTING_LIFETIME_DAYS } from "@/lib/constants";
import { CATEGORY_ATTRIBUTES } from "@/lib/categoryAttributes";
import { resolveUserId } from "@/lib/mobileAuth";

// Select-type keys and number-range keys per category (mirrors the mobile app's
// lib/carData.ts + lib/categoryFields.ts). Only key names are needed here — the
// option lists themselves are UI-only and don't affect filtering/storage.
const CATEGORY_SELECT_KEYS: Record<string, string[]> = {
  cars: ["listing_type", "rental_period", "vehicle_type", "make", "model", "year", "import_spec", "transmission", "cylinders", "exterior_color", "interior_color"],
  real_estate: ["listing_type", "rental_period", "property_type", "bedrooms", "bathrooms", "furnished"],
  land: ["listing_type", "rental_period", "land_type", "street_facing"],
  chalets: ["rental_period", "bedrooms", "pool"],
  resorts: ["rental_period", "rating", "meal_plan"],
  hotels: ["rental_period", "rating", "room_type"],
  bikes: ["listing_type", "rental_period", "bike_type", "brand", "engine_cc"],
  boats: ["listing_type", "rental_period", "boat_type", "engine_type"],
  mandoob: ["service_type", "transport_mode", "service_scope", "available_from", "available_to", "availability", "from_region", "from_city", "to_region", "to_city"],
  transport: ["vehicle_type", "availability"],
  cranes: ["crane_type"],
  heavy_equipment: ["listing_type", "rental_period", "rate_unit", "equipment_type", "brand", "condition"],
  caravan: ["listing_type", "rental_period", "caravan_size"],
};
const CATEGORY_RANGE_KEYS: Record<string, string[]> = {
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
const CATEGORY_MULTI_KEYS: Record<string, string[]> = {
  real_estate: ["amenities"],
  chalets: ["amenities"],
  resorts: ["amenities"],
  hotels: ["amenities"],
  land: ["utilities"],
  mandoob: ["additional_cities"],
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") ?? undefined;
  const q = searchParams.get("q") ?? undefined;
  const min = searchParams.get("min");
  const max = searchParams.get("max");
  const sort = searchParams.get("sort") ?? "newest";

  const where: any = {
    AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }],
  };
  if (category) where.category = category;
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
  if (min || max) {
    where.price = {};
    if (min) where.price.gte = Number(min);
    if (max) where.price.lte = Number(max);
  }
  // Region/city are available as filters on every category (cars already
  // includes them in its own rich select-key list above).
  const region = searchParams.get("region");
  const cityFilter = searchParams.get("city");
  if (region) where.AND.push({ attributes: { path: ["region"], equals: region } });
  if (cityFilter) where.AND.push({ attributes: { path: ["city"], equals: cityFilter } });
  // Category-specific attribute filters: multiple simultaneous select filters
  // plus numeric ranges for categories with rich field sets; everything else
  // still falls back to the single-dropdown attribute from CATEGORY_ATTRIBUTES.
  const selectKeys = category ? CATEGORY_SELECT_KEYS[category] : undefined;
  if (selectKeys) {
    for (const key of selectKeys) {
      const value = searchParams.get(key);
      if (value) where.AND.push({ attributes: { path: [key], equals: value } });
    }
    const rangeKeys = category ? CATEGORY_RANGE_KEYS[category] ?? [] : [];
    for (const key of rangeKeys) {
      const rMin = searchParams.get(`${key}_min`);
      const rMax = searchParams.get(`${key}_max`);
      if (rMin) where.AND.push({ attributes: { path: [key], gte: Number(rMin) } });
      if (rMax) where.AND.push({ attributes: { path: [key], lte: Number(rMax) } });
    }
    const multiKeys = category ? CATEGORY_MULTI_KEYS[category] ?? [] : [];
    for (const key of multiKeys) {
      const raw = searchParams.get(key);
      if (raw) {
        for (const value of raw.split(",")) {
          where.AND.push({ attributes: { path: [key], array_contains: value } });
        }
      }
    }
  } else {
    const attrDef = category ? CATEGORY_ATTRIBUTES[category as keyof typeof CATEGORY_ATTRIBUTES] : undefined;
    if (attrDef) {
      const attrValue = searchParams.get(attrDef.key);
      if (attrValue) {
        where.attributes = { path: [attrDef.key], equals: attrValue };
      }
    }
  }

  const orderBy =
    sort === "price_asc" ? { price: "asc" as const } :
    sort === "price_desc" ? { price: "desc" as const } :
    { createdAt: "desc" as const };

  const listings = await prisma.listing.findMany({ where, orderBy, take: 60 });
  return NextResponse.json({ listings });
}

export async function POST(req: NextRequest) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول لنشر إعلان" }, { status: 401 });
  }

  const body = await req.json();
  const {
    category, title, description, price,
    location, lat, lng, fromPlace, toPlace, fromLat, fromLng, toLat, toLng,
    viaPlace, viaLat, viaLng,
    images, ownerName, ownerPhone, attributes,
  } = body;

  if (!category || !title || !description || !price) {
    return NextResponse.json({ success: false, message: "الحقول المطلوبة غير مكتملة" }, { status: 400 });
  }

  const [currentUser, listingCount, activeSubscription] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.listing.count({ where: { userId } }),
    prisma.subscriber.findFirst({
      where: { userId, active: true, expiresAt: { gt: new Date() } },
      orderBy: { expiresAt: "desc" },
    }),
  ]);
  if (!currentUser) {
    return NextResponse.json({ success: false, message: "المستخدم غير موجود" }, { status: 404 });
  }

  const usingFreeSlot = !activeSubscription && listingCount < FREE_LISTINGS_LIMIT;
  const usingSubscription = !!activeSubscription;
  if (!usingFreeSlot && !usingSubscription) {
    return NextResponse.json(
      { success: false, message: "استخدمت إعلاناتك المجانية — يلزم الاشتراك بباقة للنشر", code: "NEEDS_SUBSCRIPTION" },
      { status: 402 }
    );
  }

  const sessionUserName = currentUser.name;
  const sessionUserEmail = currentUser.email;
  const expiresAt = new Date(Date.now() + LISTING_LIFETIME_DAYS * 24 * 60 * 60 * 1000);

  const listing = await prisma.listing.create({
    data: {
      category,
      title,
      description,
      price: Number(price),
      location: location || null,
      lat: typeof lat === "number" ? lat : null,
      lng: typeof lng === "number" ? lng : null,
      fromPlace: fromPlace || null,
      toPlace: toPlace || null,
      fromLat: typeof fromLat === "number" ? fromLat : null,
      fromLng: typeof fromLng === "number" ? fromLng : null,
      toLat: typeof toLat === "number" ? toLat : null,
      toLng: typeof toLng === "number" ? toLng : null,
      viaPlace: viaPlace || null,
      viaLat: typeof viaLat === "number" ? viaLat : null,
      viaLng: typeof viaLng === "number" ? viaLng : null,
      images: JSON.stringify(Array.isArray(images) ? images.slice(0, MAX_LISTING_IMAGES) : []),
      attributes: attributes && typeof attributes === "object" ? attributes : {},
      ownerName: ownerName || sessionUserName || null,
      ownerPhone: ownerPhone || null,
      ownerEmail: sessionUserEmail || null,
      userId,
      expiresAt,
      featured: usingSubscription && activeSubscription!.planId !== "basic",
    },
  });

  return NextResponse.json({ success: true, listing });
}
