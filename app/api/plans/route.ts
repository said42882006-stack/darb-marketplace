import { NextResponse } from "next/server";
import { getPlansWithPricing, getShopPlanWithPricing, getSingleListingPriceOMR } from "@/lib/planPricing";

// Public, unauthenticated — the live source of truth for every price shown
// or charged anywhere (the website's /pricing page and this same endpoint
// consumed by the mobile app, which otherwise carries its own local copy of
// these numbers). Whatever an admin sets on /admin is reflected here within
// ~30 seconds (lib/planPricing.ts's read cache).
export async function GET() {
  const [plans, shopPlan, singleListingPriceOMR] = await Promise.all([
    getPlansWithPricing(),
    getShopPlanWithPricing(),
    getSingleListingPriceOMR(),
  ]);
  return NextResponse.json({ success: true, plans, shopPlan, singleListingPriceOMR });
}
