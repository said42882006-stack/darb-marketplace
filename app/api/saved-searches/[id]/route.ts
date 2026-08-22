import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserId } from "@/lib/mobileAuth";

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 });
  }

  // Scoped to the caller's own userId, same as the review DELETE routes —
  // no separate ownership check needed, a mismatched id just deletes nothing.
  await prisma.savedSearch.deleteMany({ where: { id: params.id, userId } });
  return NextResponse.json({ success: true });
}
