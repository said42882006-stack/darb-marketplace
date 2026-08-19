import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toE164Oman } from "@/lib/phone";

export async function POST(req: NextRequest) {
  const { phone } = await req.json();
  if (!phone) {
    return NextResponse.json({ success: false, message: "رقم الجوال مطلوب" }, { status: 400 });
  }

  const normalized = toE164Oman(phone);
  const existing = await prisma.user.findUnique({ where: { phone: normalized }, select: { id: true } });

  return NextResponse.json({ success: true, exists: !!existing });
}
