import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserId } from "@/lib/mobileAuth";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const isEditFetch = new URL(req.url).searchParams.get("edit") === "1";
  const listing = isEditFetch
    ? await prisma.listing.findUnique({ where: { id: params.id } })
    : await prisma.listing.update({
        where: { id: params.id },
        data: { views: { increment: 1 } },
      }).catch(() => null);
  if (!listing) {
    return NextResponse.json({ message: "الإعلان غير موجود" }, { status: 404 });
  }
  return NextResponse.json({ listing });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 });
  }

  const listing = await prisma.listing.findUnique({ where: { id: params.id } });
  if (!listing) {
    return NextResponse.json({ success: false, message: "الإعلان غير موجود" }, { status: 404 });
  }
  if (listing.userId !== userId) {
    return NextResponse.json({ success: false, message: "لا تملك صلاحية تعديل هذا الإعلان" }, { status: 403 });
  }

  const { title, description, price, images, ownerPhone } = await req.json();
  if (!title || !description || !price) {
    return NextResponse.json({ success: false, message: "الحقول المطلوبة غير مكتملة" }, { status: 400 });
  }

  const updated = await prisma.listing.update({
    where: { id: params.id },
    data: {
      title,
      description,
      price: Number(price),
      images: images ? JSON.stringify(images) : listing.images,
      ownerPhone: ownerPhone || listing.ownerPhone,
    },
  });

  return NextResponse.json({ success: true, listing: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول" }, { status: 401 });
  }

  const listing = await prisma.listing.findUnique({ where: { id: params.id } });
  if (!listing) {
    return NextResponse.json({ success: false, message: "الإعلان غير موجود" }, { status: 404 });
  }

  if (listing.userId !== userId) {
    return NextResponse.json({ success: false, message: "لا تملك صلاحية حذف هذا الإعلان" }, { status: 403 });
  }

  await prisma.listing.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
