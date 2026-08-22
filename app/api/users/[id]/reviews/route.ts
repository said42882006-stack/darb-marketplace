import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserId } from "@/lib/mobileAuth";

// Mirrors /api/shops/products/[id]/reviews exactly — one review per user per
// seller (see schema comment), upserted on POST, deleted via the caller's
// own compound key so no separate ownership check is needed.

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const seller = await prisma.user.findUnique({ where: { id: params.id }, select: { id: true } });
  if (!seller) {
    return NextResponse.json({ success: false, message: "المستخدم غير موجود" }, { status: 404 });
  }

  const [reviews, aggregate, userId] = await Promise.all([
    prisma.sellerReview.findMany({
      where: { sellerId: params.id },
      include: { user: { select: { name: true, photo: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.sellerReview.aggregate({ where: { sellerId: params.id }, _avg: { rating: true }, _count: true }),
    resolveUserId(req),
  ]);

  return NextResponse.json({
    success: true,
    reviews: reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      body: r.body,
      createdAt: r.createdAt,
      userName: r.user.name,
      userPhoto: r.user.photo,
      isMine: r.userId === userId,
    })),
    averageRating: aggregate._avg.rating ?? 0,
    reviewCount: aggregate._count,
  });
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 });
  }
  if (params.id === userId) {
    return NextResponse.json({ success: false, message: "لا يمكنك تقييم نفسك" }, { status: 403 });
  }

  const seller = await prisma.user.findUnique({ where: { id: params.id }, select: { id: true } });
  if (!seller) {
    return NextResponse.json({ success: false, message: "المستخدم غير موجود" }, { status: 404 });
  }

  const { rating, body } = await req.json();
  const ratingNum = Number(rating);
  if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    return NextResponse.json({ success: false, message: "التقييم يجب أن يكون من ١ إلى ٥" }, { status: 400 });
  }
  if (!body?.trim()) {
    return NextResponse.json({ success: false, message: "اكتب تعليقك" }, { status: 400 });
  }

  const review = await prisma.sellerReview.upsert({
    where: { sellerId_userId: { sellerId: params.id, userId } },
    update: { rating: ratingNum, body: body.trim() },
    create: { sellerId: params.id, userId, rating: ratingNum, body: body.trim() },
    include: { user: { select: { name: true, photo: true } } },
  });

  return NextResponse.json({
    success: true,
    review: {
      id: review.id, rating: review.rating, body: review.body, createdAt: review.createdAt,
      userName: review.user.name, userPhoto: review.user.photo, isMine: true,
    },
  });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 });
  }

  await prisma.sellerReview.deleteMany({ where: { sellerId: params.id, userId } });
  return NextResponse.json({ success: true });
}
