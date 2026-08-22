import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Public seller profile — name, photo, member-since date, and a rating
// summary, backing the mobile app's seller profile page (tapped from a
// listing's detail page). No auth required: this is public info, same as a
// listing itself.
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const user = await prisma.user.findUnique({
    where: { id: params.id },
    select: { id: true, name: true, photo: true, createdAt: true },
  });
  if (!user) {
    return NextResponse.json({ success: false, message: "المستخدم غير موجود" }, { status: 404 });
  }

  const [aggregate, activeListingsCount] = await Promise.all([
    prisma.sellerReview.aggregate({ where: { sellerId: params.id }, _avg: { rating: true }, _count: true }),
    prisma.listing.count({
      where: {
        userId: params.id,
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
    }),
  ]);

  return NextResponse.json({
    success: true,
    seller: {
      id: user.id,
      name: user.name,
      photo: user.photo,
      createdAt: user.createdAt,
      averageRating: aggregate._avg.rating ?? 0,
      reviewCount: aggregate._count,
      activeListingsCount,
    },
  });
}
