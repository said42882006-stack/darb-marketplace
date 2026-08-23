import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveAdminUserId } from "@/lib/adminAuth";
import { invalidateCategoryStatusCache } from "@/lib/categoryStatus";

// Every currently-disabled (category, country) pair, for the admin grid to
// render as a checked/unchecked matrix against its own full category ×
// country lists (which it already has from lib/constants.ts / lib/countries.ts).
export async function GET(req: NextRequest) {
  const adminId = await resolveAdminUserId(req);
  if (!adminId) {
    return NextResponse.json({ success: false, message: "غير مصرح" }, { status: 403 });
  }
  const rows = await prisma.disabledCategory.findMany({ select: { category: true, country: true } });
  return NextResponse.json({ success: true, disabled: rows });
}

export async function PATCH(req: NextRequest) {
  const adminId = await resolveAdminUserId(req);
  if (!adminId) {
    return NextResponse.json({ success: false, message: "غير مصرح" }, { status: 403 });
  }

  const { category, country, disabled } = await req.json();
  if (!category || !country || typeof disabled !== "boolean") {
    return NextResponse.json({ success: false, message: "بيانات غير صالحة" }, { status: 400 });
  }

  if (disabled) {
    await prisma.disabledCategory.upsert({
      where: { category_country: { category, country } },
      update: {},
      create: { category, country },
    });
  } else {
    await prisma.disabledCategory.deleteMany({ where: { category, country } });
  }
  invalidateCategoryStatusCache();

  return NextResponse.json({ success: true });
}
