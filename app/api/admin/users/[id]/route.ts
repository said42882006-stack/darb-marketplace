import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveAdminUserId } from "@/lib/adminAuth";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const adminId = await resolveAdminUserId(req);
  if (!adminId) {
    return NextResponse.json({ success: false, message: "غير مصرح" }, { status: 403 });
  }
  if (params.id === adminId) {
    return NextResponse.json({ success: false, message: "لا يمكنك حظر حسابك الخاص" }, { status: 400 });
  }

  const target = await prisma.user.findUnique({ where: { id: params.id }, select: { isAdmin: true } });
  if (!target) {
    return NextResponse.json({ success: false, message: "المستخدم غير موجود" }, { status: 404 });
  }
  if (target.isAdmin) {
    return NextResponse.json({ success: false, message: "لا يمكن حظر حساب مالك آخر" }, { status: 400 });
  }

  const { isBanned, banReason } = await req.json();
  const user = await prisma.user.update({
    where: { id: params.id },
    data: { isBanned: !!isBanned, banReason: isBanned ? (banReason?.trim() || null) : null },
    select: { id: true, isBanned: true, banReason: true },
  });

  return NextResponse.json({ success: true, user });
}
