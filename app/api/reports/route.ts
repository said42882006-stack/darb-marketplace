import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserId } from "@/lib/mobileAuth";

const VALID_REASONS = ["spam", "misleading", "prohibited", "duplicate", "other"];

export async function POST(req: NextRequest) {
  const userId = await resolveUserId(req); // optional — anonymous reports still allowed
  const { listingId, reason, details } = await req.json();

  if (!listingId || !reason || !VALID_REASONS.includes(reason)) {
    return NextResponse.json({ success: false, message: "بيانات البلاغ غير مكتملة" }, { status: 400 });
  }

  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) {
    return NextResponse.json({ success: false, message: "الإعلان غير موجود" }, { status: 404 });
  }

  await prisma.report.create({
    data: { listingId, reporterId: userId || null, reason, details: details || null },
  });

  return NextResponse.json({ success: true });
}
