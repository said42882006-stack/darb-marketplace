import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserId } from "@/lib/mobileAuth";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const [product, ratingAgg] = await Promise.all([
    prisma.shopProduct.findUnique({
      where: { id: params.id },
      include: { shop: { include: { owner: { select: { shopSubscriptionExpiresAt: true } } } } },
    }),
    prisma.productReview.aggregate({ where: { productId: params.id }, _avg: { rating: true }, _count: true }),
  ]);
  if (!product) {
    return NextResponse.json({ success: false, message: "المنتج غير موجود" }, { status: 404 });
  }

  const subscriptionActive = !!product.shop.owner.shopSubscriptionExpiresAt && product.shop.owner.shopSubscriptionExpiresAt > new Date();

  return NextResponse.json({
    success: true,
    product: {
      id: product.id, shopId: product.shopId, name: product.name, price: product.price, description: product.description,
      images: product.images, available: product.available, country: product.shop.country,
      averageRating: ratingAgg._avg.rating ?? 0, reviewCount: ratingAgg._count,
    },
    shop: {
      id: product.shop.id, ownerId: product.shop.ownerId, name: product.shop.name, avatar: product.shop.avatar,
      ownerPhone: product.shop.ownerPhone, country: product.shop.country, subscriptionActive,
    },
  });
}

async function requireOwnedProduct(req: NextRequest, productId: string) {
  const userId = await resolveUserId(req);
  if (!userId) return { error: NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 }) };

  const product = await prisma.shopProduct.findUnique({ where: { id: productId }, include: { shop: true } });
  if (!product) return { error: NextResponse.json({ success: false, message: "المنتج غير موجود" }, { status: 404 }) };
  if (product.shop.ownerId !== userId) return { error: NextResponse.json({ success: false, message: "غير مصرّح لك" }, { status: 403 }) };

  return { userId, product };
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireOwnedProduct(req, params.id);
  if (auth.error) return auth.error;

  const { name, price, description, images, available } = await req.json();
  if (!name?.trim() || !description?.trim() || typeof price !== "number") {
    return NextResponse.json({ success: false, message: "الحقول المطلوبة غير مكتملة" }, { status: 400 });
  }

  const product = await prisma.shopProduct.update({
    where: { id: params.id },
    data: {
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
      images: product.images, available: product.available, country: auth.product.shop.country,
    },
  });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireOwnedProduct(req, params.id);
  if (auth.error) return auth.error;

  await prisma.shopProduct.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
