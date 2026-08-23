import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveAdminUserId } from "@/lib/adminAuth";

export async function GET(req: NextRequest) {
  const adminId = await resolveAdminUserId(req);
  if (!adminId) {
    return NextResponse.json({ success: false, message: "غير مصرح" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status")?.trim();
  const country = searchParams.get("country")?.trim();

  const reports = await prisma.report.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(country ? { listing: { country } } : {}),
    },
    include: { listing: { select: { id: true, title: true, category: true, country: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({
    success: true,
    reports: reports.map((r) => ({
      id: r.id,
      reason: r.reason,
      details: r.details,
      status: r.status,
      createdAt: r.createdAt,
      listing: r.listing,
    })),
  });
}
