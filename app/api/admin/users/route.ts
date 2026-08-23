import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveAdminUserId } from "@/lib/adminAuth";
import { parsePhoneNumber } from "@/lib/countries";

// Country isn't a stored column on User (see lib/countries.ts), so filtering
// by it means fetching a candidate batch and deriving country per-row in
// JS, same approach as the stats route. Fine at this app's current scale;
// would need a stored column + DB-level filtering if the user base grows
// into the tens of thousands.
const CANDIDATE_LIMIT = 500;
const RESULT_LIMIT = 150;

export async function GET(req: NextRequest) {
  const adminId = await resolveAdminUserId(req);
  if (!adminId) {
    return NextResponse.json({ success: false, message: "غير مصرح" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const country = searchParams.get("country")?.trim();

  const candidates = await prisma.user.findMany({
    where: q ? { OR: [{ name: { contains: q } }, { phone: { contains: q } }] } : undefined,
    orderBy: { createdAt: "desc" },
    take: CANDIDATE_LIMIT,
    select: { id: true, name: true, phone: true, isAdmin: true, isBanned: true, banReason: true, createdAt: true },
  });

  const withCountry = candidates.map((u) => ({
    ...u,
    country: u.phone ? parsePhoneNumber(u.phone).country.code : "OM",
  }));

  const filtered = country ? withCountry.filter((u) => u.country === country) : withCountry;

  return NextResponse.json({ success: true, users: filtered.slice(0, RESULT_LIMIT), truncated: filtered.length > RESULT_LIMIT });
}
