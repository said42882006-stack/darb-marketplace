import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveAdminUserId } from "@/lib/adminAuth";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const adminId = await resolveAdminUserId(req);
  if (!adminId) {
    return NextResponse.json({ success: false, message: "غير مصرح" }, { status: 403 });
  }

  const report = await prisma.report.findUnique({ where: { id: params.id } });
  if (!report) {
    return NextResponse.json({ success: false, message: "البلاغ غير موجود" }, { status: 404 });
  }

  const { action } = await req.json();
  if (action === "delete_listing") {
    // Cascades: deleting the listing removes this report (and every other
    // report against it) along with it — see Report.listing's onDelete.
    await prisma.listing.delete({ where: { id: report.listingId } }).catch(() => {});
    return NextResponse.json({ success: true, deletedListing: true });
  }
  if (action === "resolve" || action === "dismiss") {
    await prisma.report.update({ where: { id: params.id }, data: { status: action === "resolve" ? "resolved" : "dismissed" } });
    return NextResponse.json({ success: true });
  }
  return NextResponse.json({ success: false, message: "إجراء غير معروف" }, { status: 400 });
}
