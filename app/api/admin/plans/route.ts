import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveAdminUserId } from "@/lib/adminAuth";
import { PRICEABLE_IDS, invalidatePricingCache, getAdminPricingMatrix } from "@/lib/planPricing";

// Every plan × every supported country, resolved — what the admin pricing
// matrix renders (override or computed default, plus which is which).
export async function GET(req: NextRequest) {
  const adminId = await resolveAdminUserId(req);
  if (!adminId) {
    return NextResponse.json({ success: false, message: "غير مصرح" }, { status: 403 });
  }
  const matrix = await getAdminPricingMatrix();
  return NextResponse.json({ success: true, matrix });
}

// Sets an explicit override for one (planId, country) pair. A "country":"OM"
// override changes that plan's base price (and so every other country that
// doesn't have its own override, via the standing multiplier); overriding
// any other country only ever affects that one country.
export async function PATCH(req: NextRequest) {
  const adminId = await resolveAdminUserId(req);
  if (!adminId) {
    return NextResponse.json({ success: false, message: "غير مصرح" }, { status: 403 });
  }

  const { planId, country, monthlyPriceOMR, yearlyPriceOMR } = await req.json();
  if (!PRICEABLE_IDS.includes(planId) || !country) {
    return NextResponse.json({ success: false, message: "بيانات غير صالحة" }, { status: 400 });
  }
  const monthly = Number(monthlyPriceOMR);
  if (!Number.isFinite(monthly) || monthly <= 0) {
    return NextResponse.json({ success: false, message: "سعر شهري غير صالح" }, { status: 400 });
  }
  let yearly: number | null = null;
  if (planId !== "single_listing") {
    yearly = Number(yearlyPriceOMR);
    if (!Number.isFinite(yearly) || yearly <= 0) {
      return NextResponse.json({ success: false, message: "سعر سنوي غير صالح" }, { status: 400 });
    }
  }

  await prisma.planPricing.upsert({
    where: { planId_country: { planId, country } },
    update: { monthlyPriceOMR: monthly, yearlyPriceOMR: yearly },
    create: { planId, country, monthlyPriceOMR: monthly, yearlyPriceOMR: yearly },
  });
  invalidatePricingCache();

  return NextResponse.json({ success: true });
}

// Removes an override, reverting that (planId, country) pair back to the
// computed default (base price × the country's standing multiplier).
export async function DELETE(req: NextRequest) {
  const adminId = await resolveAdminUserId(req);
  if (!adminId) {
    return NextResponse.json({ success: false, message: "غير مصرح" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const planId = searchParams.get("planId");
  const country = searchParams.get("country");
  if (!planId || !country) {
    return NextResponse.json({ success: false, message: "بيانات غير صالحة" }, { status: 400 });
  }

  await prisma.planPricing.deleteMany({ where: { planId, country } });
  invalidatePricingCache();

  return NextResponse.json({ success: true });
}
