import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveAdminUserId } from "@/lib/adminAuth";
import { parsePhoneNumber } from "@/lib/countries";
import { getPlansWithPricing, getShopPlanWithPricing } from "@/lib/planPricing";

// There's no stored ledger of what was actually charged historically
// (PendingPayment never persisted the amount) — so "revenue" here is an
// ESTIMATE derived from currently-active subscriptions priced at today's
// rates, not a historical total. That's stated explicitly in the response
// shape (`estimated: true`) so the admin UI can label it honestly.
export async function GET(req: NextRequest) {
  const adminId = await resolveAdminUserId(req);
  if (!adminId) {
    return NextResponse.json({ success: false, message: "غير مصرح" }, { status: 403 });
  }

  const now = new Date();
  const [totalUsers, activeSubscribers, totalListings, activeListings, totalShops, activeShops, plans, shopPlan] = await Promise.all([
    prisma.user.count(),
    prisma.subscriber.findMany({
      where: { active: true, expiresAt: { gt: now } },
      select: { planId: true, interval: true, user: { select: { phone: true } } },
    }),
    prisma.listing.count(),
    prisma.listing.count({ where: { OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] } }),
    prisma.shop.count(),
    prisma.shop.count({ where: { owner: { shopSubscriptionExpiresAt: { gt: now } } } }),
    getPlansWithPricing(),
    getShopPlanWithPricing(),
  ]);

  // Per-plan counts + per-country breakdown, in one pass over the active
  // subscriber list — country isn't a stored column, so it's derived from
  // each subscriber's own phone number the same way listings/shops do.
  const byPlan: Record<string, number> = {};
  const byCountry: Record<string, number> = {};
  let monthlyRevenueEstimateOMR = 0;
  for (const sub of activeSubscribers) {
    byPlan[sub.planId] = (byPlan[sub.planId] ?? 0) + 1;
    const country = sub.user?.phone ? parsePhoneNumber(sub.user.phone).country.code : "OM";
    byCountry[country] = (byCountry[country] ?? 0) + 1;
    const plan = plans.find((p) => p.id === sub.planId);
    if (plan) {
      monthlyRevenueEstimateOMR += sub.interval === "yearly" ? plan.yearlyPriceOMR / 12 : plan.monthlyPriceOMR;
    }
  }

  const shopSubscribers = await prisma.user.findMany({
    where: { shopSubscriptionExpiresAt: { gt: now } },
    select: { phone: true },
  });
  const shopByCountry: Record<string, number> = {};
  for (const s of shopSubscribers) {
    const country = s.phone ? parsePhoneNumber(s.phone).country.code : "OM";
    shopByCountry[country] = (shopByCountry[country] ?? 0) + 1;
  }
  const shopMonthlyRevenueEstimateOMR = shopSubscribers.length * shopPlan.monthlyPriceOMR;

  return NextResponse.json({
    success: true,
    estimated: true,
    totalUsers,
    listings: { total: totalListings, active: activeListings },
    shops: { total: totalShops, active: activeShops, byCountry: shopByCountry },
    subscribers: {
      total: activeSubscribers.length,
      byPlan,
      byCountry,
    },
    revenue: {
      monthlyEstimateOMR: Math.round((monthlyRevenueEstimateOMR + shopMonthlyRevenueEstimateOMR) * 100) / 100,
      listingsMonthlyEstimateOMR: Math.round(monthlyRevenueEstimateOMR * 100) / 100,
      shopsMonthlyEstimateOMR: Math.round(shopMonthlyRevenueEstimateOMR * 100) / 100,
    },
  });
}
