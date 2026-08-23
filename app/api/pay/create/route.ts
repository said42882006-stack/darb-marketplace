import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hasLiveThawaniKey, createCheckoutSession, omrToBaisa } from "@/lib/thawani";
import { Plan } from "@/lib/constants";
import { getPlansWithPricing, getShopPlanWithPricing, getSingleListingPriceOMR } from "@/lib/planPricing";
import { resolveUserId } from "@/lib/mobileAuth";
import { parsePhoneNumber } from "@/lib/countries";
import { getLocalPrice } from "@/lib/countryPricing";

// Two paid products: a recurring subscription, or a one-time single-listing
// "إطار" credit. The buyer's own country (derived from their registered
// phone) determines the real OMR amount charged — full price for GCC
// neighbors, a fair discount for weaker economies. Thawani only ever
// charges in OMR; countryCode is just used to compute the right amount and
// show the buyer their local-currency equivalent for clarity.
//
// Prices come from the live, admin-editable PlanPricing table (via
// getPlansWithPricing/getShopPlanWithPricing) rather than the static
// lib/constants.ts numbers — this is the one place those numbers turn into
// an actual charge, so it must never read a stale/local copy.
async function resolvePurchase(kind: string, body: any, userId: string | undefined, countryCode: string) {
  if (kind === "subscription") {
    const plans = await getPlansWithPricing();
    const plan = plans.find((p: Plan) => p.id === body.planId);
    if (!plan) return null;
    const interval = body.interval === "yearly" ? "yearly" : "monthly";
    const basePriceOMR = interval === "yearly" ? plan.yearlyPriceOMR : plan.monthlyPriceOMR;
    const local = getLocalPrice(basePriceOMR, countryCode);
    return {
      name: `اشتراك ${plan.name} - ${interval === "yearly" ? "سنوي" : "شهري"} (${local.displayAmount} ${local.currency})`,
      amountOMR: local.omrCharged,
      localPrice: local,
      payload: { userId, planId: plan.id, interval },
    };
  }
  if (kind === "single_listing") {
    const priceOMR = await getSingleListingPriceOMR();
    const local = getLocalPrice(priceOMR, countryCode);
    return {
      name: `إطار — إعلان فردي (أسبوع) (${local.displayAmount} ${local.currency})`,
      amountOMR: local.omrCharged,
      localPrice: local,
      payload: { userId },
    };
  }
  if (kind === "shop_subscription") {
    const shopPlan = await getShopPlanWithPricing();
    const interval = body.interval === "yearly" ? "yearly" : "monthly";
    const basePriceOMR = interval === "yearly" ? shopPlan.yearlyPriceOMR : shopPlan.monthlyPriceOMR;
    const local = getLocalPrice(basePriceOMR, countryCode);
    return {
      name: `${shopPlan.name} - ${interval === "yearly" ? "سنوي" : "شهري"} (${local.displayAmount} ${local.currency})`,
      amountOMR: local.omrCharged,
      localPrice: local,
      payload: { userId, interval },
    };
  }
  return null;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { kind } = body;
  if (kind !== "subscription" && kind !== "single_listing" && kind !== "shop_subscription") {
    return NextResponse.json({ success: false, message: "نوع عملية غير معروف" }, { status: 400 });
  }

  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 });
  }

  const buyer = await prisma.user.findUnique({ where: { id: userId }, select: { phone: true, hasUsedShopFreeMonth: true } });
  const countryCode = buyer?.phone ? parsePhoneNumber(buyer.phone).country.code : "OM";

  // "أول شهر مجانًا" — a brand-new shop subscriber on the monthly plan skips
  // payment entirely rather than going through Thawani/mock-confirm for a
  // zero-amount charge (most gateways reject those anyway). Claimed exactly
  // once per user via hasUsedShopFreeMonth, independent of later expiry or
  // resubscribe cycles.
  const interval = body.interval === "yearly" ? "yearly" : "monthly";
  if (kind === "shop_subscription" && interval === "monthly" && buyer && !buyer.hasUsedShopFreeMonth) {
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await prisma.user.update({
      where: { id: userId },
      data: { shopSubscriptionExpiresAt: expiresAt, hasUsedShopFreeMonth: true },
    });
    return NextResponse.json({ success: true, free: true, redirect: "/shop/edit" });
  }

  const purchase = await resolvePurchase(kind, body, userId, countryCode);
  if (!purchase) {
    return NextResponse.json({ success: false, message: "طلب غير صالح" }, { status: 400 });
  }

  const pending = await prisma.pendingPayment.create({
    data: { kind, payload: JSON.stringify(purchase.payload), status: "pending" },
  });

  if (!hasLiveThawaniKey()) {
    // Mock mode — client will show the card-form simulation and call /api/pay/mock-confirm.
    return NextResponse.json({
      success: true, live: false, pendingId: pending.id, amountOMR: purchase.amountOMR, name: purchase.name,
      localPrice: purchase.localPrice,
    });
  }

  const base = process.env.NEXT_PUBLIC_BASE_URL;
  const result = await createCheckoutSession({
    products: [{ name: purchase.name, unitAmountBaisa: omrToBaisa(purchase.amountOMR) }],
    clientReferenceId: pending.id,
    successUrl: `${base}/api/pay/callback?ref=${pending.id}`,
    cancelUrl: `${base}/pay/failed?reason=cancelled`,
  });

  if (!result.success) {
    await prisma.pendingPayment.update({ where: { id: pending.id }, data: { status: "failed" } });
    return NextResponse.json({ success: false, message: result.message }, { status: 502 });
  }

  await prisma.pendingPayment.update({ where: { id: pending.id }, data: { thawaniSessionId: result.sessionId } });

  return NextResponse.json({ success: true, live: true, redirectUrl: result.paymentUrl });
}
