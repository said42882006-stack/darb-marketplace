import { NextRequest, NextResponse } from "next/server";
import { getDisabledCategoriesForCountry } from "@/lib/categoryStatus";

// Public, unauthenticated — which category ids are admin-disabled for a
// given country, so the website and mobile app can both hide the same
// tiles from their category grid. A missing/unknown country just returns
// whatever's disabled for it (empty set if nothing was ever toggled there).
export async function GET(req: NextRequest) {
  const country = new URL(req.url).searchParams.get("country") || "OM";
  const disabled = await getDisabledCategoriesForCountry(country);
  return NextResponse.json({ success: true, disabled });
}
