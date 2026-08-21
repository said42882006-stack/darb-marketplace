import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserId } from "@/lib/mobileAuth";
import { parsePhoneNumber } from "@/lib/countries";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const shop = await prisma.shop.findUnique({
    where: { id: params.id },
    include: {
      owner: { select: { shopSubscriptionExpiresAt: true } },
      products: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!shop) {
    return NextResponse.json({ success: false, message: "المحل غير موجود" }, { status: 404 });
  }

  const subscriptionActive = !!shop.owner.shopSubscriptionExpiresAt && shop.owner.shopSubscriptionExpiresAt > new Date();

  return NextResponse.json({
    success: true,
    shop: {
      id: shop.id, ownerId: shop.ownerId, name: shop.name, description: shop.description,
      coverPhoto: shop.coverPhoto, avatar: shop.avatar, location: shop.location, lat: shop.lat, lng: shop.lng,
      ownerPhone: shop.ownerPhone, country: shop.country, category: shop.category, workingHours: shop.workingHours,
      subscriptionActive, createdAt: shop.createdAt,
    },
    products: shop.products.map((p) => ({
      id: p.id, shopId: p.shopId, name: p.name, price: p.price, description: p.description, images: p.images, available: p.available,
      country: shop.country, // products don't have their own country — they always match the parent shop's
    })),
  });
}

async function requireOwnedActiveShop(req: NextRequest, shopId: string) {
  const userId = await resolveUserId(req);
  if (!userId) return { error: NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 }) };

  const shop = await prisma.shop.findUnique({ where: { id: shopId } });
  if (!shop) return { error: NextResponse.json({ success: false, message: "المحل غير موجود" }, { status: 404 }) };
  if (shop.ownerId !== userId) return { error: NextResponse.json({ success: false, message: "غير مصرّح لك" }, { status: 403 }) };

  return { userId, shop };
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireOwnedActiveShop(req, params.id);
  if (auth.error) return auth.error;

  const user = await prisma.user.findUnique({ where: { id: auth.userId }, select: { shopSubscriptionExpiresAt: true } });
  const subscriptionActive = !!user?.shopSubscriptionExpiresAt && user.shopSubscriptionExpiresAt > new Date();
  if (!subscriptionActive) {
    return NextResponse.json(
      { success: false, message: "اشتراك المحلات غير فعّال", code: "NEEDS_SHOP_SUBSCRIPTION" },
      { status: 402 }
    );
  }

  const { name, description, coverPhoto, avatar, location, lat, lng, ownerPhone, category, workingHours } = await req.json();
  if (!name?.trim() || !description?.trim() || !location?.trim()) {
    return NextResponse.json({ success: false, message: "الحقول المطلوبة غير مكتملة" }, { status: 400 });
  }

  const shop = await prisma.shop.update({
    where: { id: params.id },
    data: {
      name: name.trim(),
      description: description.trim(),
      coverPhoto: coverPhoto || null,
      avatar: avatar || null,
      location: location.trim(),
      lat: typeof lat === "number" ? lat : null,
      lng: typeof lng === "number" ? lng : null,
      ownerPhone: ownerPhone || undefined,
      country: ownerPhone ? parsePhoneNumber(ownerPhone).country.code : undefined,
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

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireOwnedActiveShop(req, params.id);
  if (auth.error) return auth.error;

  await prisma.shop.delete({ where: { id: params.id } }); // ShopProduct rows cascade via the schema's onDelete: Cascade

  return NextResponse.json({ success: true });
}
