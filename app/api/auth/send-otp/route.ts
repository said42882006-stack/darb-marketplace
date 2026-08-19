import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendSmsOtp } from "@/lib/sms";
import { generateOtp, toE164Oman } from "@/lib/phone";

export async function POST(req: NextRequest) {
  const { phone } = await req.json();
  if (!phone || phone.replace(/\D/g, "").length < 8) {
    return NextResponse.json({ success: false, message: "رقم الجوال غير صالح" }, { status: 400 });
  }

  const normalized = toE164Oman(phone);

  const existing = await prisma.phoneVerification.findUnique({ where: { phone: normalized } });
  if (existing) {
    const lastSentAt = new Date(existing.expiresAt.getTime() - 10 * 60 * 1000);
    const secondsSinceLastSend = (Date.now() - lastSentAt.getTime()) / 1000;
    if (secondsSinceLastSend < 45) {
      return NextResponse.json(
        { success: false, message: "انتظر قليلاً قبل طلب رمز جديد" },
        { status: 429 }
      );
    }
  }

  const code = generateOtp();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.phoneVerification.upsert({
    where: { phone: normalized },
    create: { phone: normalized, code, expiresAt, attempts: 0, verified: false },
    update: { code, expiresAt, attempts: 0, verified: false, verifiedAt: null },
  });

  const result = await sendSmsOtp(phone, code).catch((err) => {
    console.error("[sms] OTP send failed:", err);
    return { sent: false, mode: "mock" as const };
  });

  return NextResponse.json({ success: true, whatsappMode: result.mode });
}
