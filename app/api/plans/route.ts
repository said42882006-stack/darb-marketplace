import { NextRequest, NextResponse } from "next/server";
import { getPlansWithPricing, getShopPlanWithPricing, getSingleListingPriceOMR } from "@/lib/planPricing";

// Public, unauthenticated — the live source of truth for every price shown
// or charged anywhere (the website's /pricing page and this same endpoint
// consumed by the mobile app, which otherwise carries its own local copy of
// these numbers). Whatever an admin sets on /admin — globally or for one
// specific country — is reflected here within ~30 seconds (lib/planPricing.ts's
// read cache). country defaults to Oman for a caller that doesn't know its
// own country yet (e.g. a logged-out visitor).
export async function GET(req: NextRequest) {
  const country = new URL(req.url).searchParams.get("country") || "OM";
  const [plans, shopPlan, singleListingPriceOMR] = await Promise.all([
    getPlansWithPricing(country),
    getShopPlanWithPricing(country),
    getSingleListingPriceOMR(country),
  ]);
  return NextResponse.json({ success: true, plans, shopPlan, singleListingPriceOMR });
}
