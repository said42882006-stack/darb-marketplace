import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveAdminUserId } from "@/lib/adminAuth";
import { PRICEABLE_IDS, invalidatePricingCache } from "@/lib/planPricing";

// Admin-only price edit — upserts one row of the PlanPricing override table.
// Plan shape (name/features/limits) is still code-only; only price moves.
export async function PATCH(req: NextRequest) {
  const adminId = await resolveAdminUserId(req);
  if (!adminId) {
    return NextResponse.json({ success: false, message: "غير مصرح" }, { status: 403 });
  }

  const { id, monthlyPriceOMR, yearlyPriceOMR } = await req.json();
  if (!PRICEABLE_IDS.includes(id)) {
    return NextResponse.json({ success: false, message: "باقة غير معروفة" }, { status: 400 });
  }
  const monthly = Number(monthlyPriceOMR);
  if (!Number.isFinite(monthly) || monthly <= 0) {
    return NextResponse.json({ success: false, message: "سعر شهري غير صالح" }, { status: 400 });
  }
  let yearly: number | null = null;
  if (id !== "single_listing") {
    yearly = Number(yearlyPriceOMR);
    if (!Number.isFinite(yearly) || yearly <= 0) {
      return NextResponse.json({ success: false, message: "سعر سنوي غير صالح" }, { status: 400 });
    }
  }

  await prisma.planPricing.upsert({
    where: { id },
    update: { monthlyPriceOMR: monthly, yearlyPriceOMR: yearly },
    create: { id, monthlyPriceOMR: monthly, yearlyPriceOMR: yearly },
  });
  invalidatePricingCache();

  return NextResponse.json({ success: true });
}
