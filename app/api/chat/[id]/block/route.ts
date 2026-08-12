import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserId } from "@/lib/mobileAuth";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 });
  }

  const conversation = await prisma.conversation.findUnique({ where: { id: params.id } });
  if (!conversation) {
    return NextResponse.json({ success: false, message: "المحادثة غير موجودة" }, { status: 404 });
  }
  if (conversation.buyerId !== userId && conversation.sellerId !== userId) {
    return NextResponse.json({ success: false, message: "لا تملك صلاحية بهذه المحادثة" }, { status: 403 });
  }

  const { blocked } = await req.json(); // true = block, false = unblock
  const isBuyer = conversation.buyerId === userId;

  const updated = await prisma.conversation.update({
    where: { id: params.id },
    data: isBuyer ? { blockedByBuyer: !!blocked } : { blockedBySeller: !!blocked },
  });

  return NextResponse.json({ success: true, blocked: isBuyer ? updated.blockedByBuyer : updated.blockedBySeller });
}
