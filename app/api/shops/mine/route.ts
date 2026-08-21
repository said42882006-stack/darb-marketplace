import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserId } from "@/lib/mobileAuth";

// Used by the mobile app's "محلي" management screen to decide whether to show
// the shop-subscription paywall or the create/edit form (pre-filled if a shop
// already exists).
export async function GET(req: NextRequest) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { shopSubscriptionExpiresAt: true } });
  if (!user) {
    return NextResponse.json({ success: false, message: "المستخدم غير موجود" }, { status: 404 });
  }
  const subscriptionActive = !!user.shopSubscriptionExpiresAt && user.shopSubscriptionExpiresAt > new Date();

  const shop = await prisma.shop.findUnique({ where: { ownerId: userId } });

  return NextResponse.json({
    success: true,
    subscriptionActive,
    shop: shop
      ? {
          id: shop.id, ownerId: shop.ownerId, name: shop.name, description: shop.description,
          coverPhoto: shop.coverPhoto, avatar: shop.avatar, location: shop.location, lat: shop.lat, lng: shop.lng,
          ownerPhone: shop.ownerPhone, country: shop.country, category: shop.category, workingHours: shop.workingHours,
          subscriptionActive, createdAt: shop.createdAt,
        }
      : null,
  });
}
