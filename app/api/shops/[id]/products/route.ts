import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserId } from "@/lib/mobileAuth";
import { SHOP_PLAN } from "@/lib/constants";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 });
  }

  const shop = await prisma.shop.findUnique({ where: { id: params.id } });
  if (!shop) {
    return NextResponse.json({ success: false, message: "المحل غير موجود" }, { status: 404 });
  }
  if (shop.ownerId !== userId) {
    return NextResponse.json({ success: false, message: "غير مصرّح لك" }, { status: 403 });
  }

  const owner = await prisma.user.findUnique({ where: { id: userId }, select: { shopSubscriptionExpiresAt: true } });
  const subscriptionActive = !!owner?.shopSubscriptionExpiresAt && owner.shopSubscriptionExpiresAt > new Date();
  if (!subscriptionActive) {
    return NextResponse.json(
      { success: false, message: "اشتراك المحلات غير فعّال", code: "NEEDS_SHOP_SUBSCRIPTION" },
      { status: 402 }
    );
  }

  const productCount = await prisma.shopProduct.count({ where: { shopId: shop.id } });
  if (productCount >= SHOP_PLAN.maxProducts) {
    return NextResponse.json(
      { success: false, message: `وصلت الحد الأقصى (${SHOP_PLAN.maxProducts} منتج) لباقتك الحالية` },
      { status: 403 }
    );
  }

  const { name, price, description, images, available } = await req.json();
  if (!name?.trim() || !description?.trim() || typeof price !== "number") {
    return NextResponse.json({ success: false, message: "الحقول المطلوبة غير مكتملة" }, { status: 400 });
  }

  const product = await prisma.shopProduct.create({
    data: {
      shopId: shop.id,
      name: name.trim(),
      price,
      description: description.trim(),
      images: JSON.stringify(Array.isArray(images) ? images : []),
      available: available !== false,
    },
  });

  return NextResponse.json({
    success: true,
    product: {
      id: product.id, shopId: product.shopId, name: product.name, price: product.price, description: product.description,
      images: product.images, available: product.available, country: shop.country,
    },
  });
}
