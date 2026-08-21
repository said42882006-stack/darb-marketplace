import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserId } from "@/lib/mobileAuth";
import { parsePhoneNumber } from "@/lib/countries";

function shopSummary(shop: {
  id: string; name: string; location: string | null; coverPhoto: string | null; avatar: string | null; category: string | null;
  owner: { shopSubscriptionExpiresAt: Date | null };
  _count: { products: number };
}) {
  const expiresAt = shop.owner.shopSubscriptionExpiresAt;
  return {
    id: shop.id,
    name: shop.name,
    location: shop.location,
    coverPhoto: shop.coverPhoto,
    avatar: shop.avatar,
    category: shop.category,
    subscriptionActive: !!expiresAt && expiresAt > new Date(),
    productCount: shop._count.products,
  };
}

// Must match lib/constants.ts SHOP_CATEGORIES in the mobile/web projects — a
// shop's category is a free-form string (so an owner can type a custom
// business type when none of the fixed chips fit), so "other" here means
// "anything not in this known list", not a literal stored value.
const KNOWN_SHOP_CATEGORIES = [
  "clothing", "accessories", "beauty", "electronics", "home", "furniture", "food", "sports", "gifts",
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const category = searchParams.get("category")?.trim();
  const country = searchParams.get("country")?.trim();

  // Unlike regular listings, the shop directory isn't scoped to the viewer's
  // own country by default (a browsing customer may want to see shops from
  // any of the supported countries) — the mobile app instead offers an
  // explicit country filter, "all countries" (no param) being the default.
  const shops = await prisma.shop.findMany({
    where: {
      owner: { shopSubscriptionExpiresAt: { gt: new Date() } },
      ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
      ...(country ? { country } : {}),
      ...(category
        ? category === "other"
          ? { category: { not: null, notIn: KNOWN_SHOP_CATEGORIES } }
          : { category }
        : {}),
    },
    include: { owner: { select: { shopSubscriptionExpiresAt: true } }, _count: { select: { products: true } } },
    orderBy: { createdAt: "desc" },
    take: 60,
  });

  return NextResponse.json({ success: true, shops: shops.map(shopSummary) });
}

export async function POST(req: NextRequest) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return NextResponse.json({ success: false, message: "المستخدم غير موجود" }, { status: 404 });
  }
  const subscriptionActive = !!user.shopSubscriptionExpiresAt && user.shopSubscriptionExpiresAt > new Date();
  if (!subscriptionActive) {
    return NextResponse.json(
      { success: false, message: "يلزم اشتراك المحلات لفتح محل", code: "NEEDS_SHOP_SUBSCRIPTION" },
      { status: 402 }
    );
  }

  const existing = await prisma.shop.findUnique({ where: { ownerId: userId } });
  if (existing) {
    return NextResponse.json({ success: false, message: "عندك محل مسجّل مسبقاً" }, { status: 409 });
  }

  const { name, description, coverPhoto, avatar, location, lat, lng, ownerPhone, category, workingHours } = await req.json();
  if (!name?.trim() || !description?.trim() || !location?.trim()) {
    return NextResponse.json({ success: false, message: "الحقول المطلوبة غير مكتملة" }, { status: 400 });
  }

  const resolvedOwnerPhone = ownerPhone || user.phone;

  const shop = await prisma.shop.create({
    data: {
      ownerId: userId,
      name: name.trim(),
      description: description.trim(),
      coverPhoto: coverPhoto || null,
      avatar: avatar || null,
      location: location.trim(),
      lat: typeof lat === "number" ? lat : null,
      lng: typeof lng === "number" ? lng : null,
      ownerPhone: resolvedOwnerPhone,
      country: parsePhoneNumber(resolvedOwnerPhone).country.code,
      category: category || null,
      workingHours: workingHours?.trim() || null,
    },
  });

  return NextResponse.json({
    success: true,
    shop: {
      id: shop.id, ownerId: shop.ownerId, name: shop.name, description: shop.description,
      coverPhoto: shop.coverPhoto, avatar: shop.avatar, location: shop.location, lat: shop.lat, lng: shop.lng,
      ownerPhone: shop.ownerPhone, country: shop.country, category: shop.category, workingHours: shop.workingHours,
      subscriptionActive: true, createdAt: shop.createdAt,
    },
  });
}
