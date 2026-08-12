import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserId } from "@/lib/mobileAuth";

export async function POST(req: NextRequest) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 });
  }

  const { pushToken } = await req.json();
  if (!pushToken) {
    return NextResponse.json({ success: false, message: "الرمز مطلوب" }, { status: 400 });
  }

  await prisma.user.update({ where: { id: userId }, data: { pushToken } });
  return NextResponse.json({ success: true });
}
