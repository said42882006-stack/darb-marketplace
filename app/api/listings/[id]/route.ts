import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveUserId } from "@/lib/mobileAuth";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const isEditFetch = new URL(req.url).searchParams.get("edit") === "1";
  const listing = isEditFetch
    ? await prisma.listing.findUnique({ where: { id: params.id }, include: { user: { select: { photo: true } } } })
    : await prisma.listing.update({
        where: { id: params.id },
        data: { views: { increment: 1 } },
        include: { user: { select: { photo: true } } },
      }).catch(() => null);
  if (!listing) {
    return NextResponse.json({ message: "الإعلان غير موجود" }, { status: 404 });
  }
  // The seller-profile link on the listing detail page needs a live avatar —
  // `ownerName`/`ownerPhone` are snapshotted onto the listing at posting
  // time, but there's no `ownerPhoto` column, so it's joined in fresh here.
  const { user, ...rest } = listing;
  return NextResponse.json({ listing: { ...rest, ownerPhoto: user?.photo ?? null } });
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

  const {
    title, description, price, images, ownerPhone,
    location, lat, lng, fromPlace, toPlace, fromLat, fromLng, toLat, toLng,
    attributes,
  } = await req.json();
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
      location: location !== undefined ? (location || null) : listing.location,
      lat: typeof lat === "number" ? lat : listing.lat,
      lng: typeof lng === "number" ? lng : listing.lng,
      fromPlace: fromPlace !== undefined ? (fromPlace || null) : listing.fromPlace,
      toPlace: toPlace !== undefined ? (toPlace || null) : listing.toPlace,
      fromLat: typeof fromLat === "number" ? fromLat : listing.fromLat,
      fromLng: typeof fromLng === "number" ? fromLng : listing.fromLng,
      toLat: typeof toLat === "number" ? toLat : listing.toLat,
      toLng: typeof toLng === "number" ? toLng : listing.toLng,
      attributes: attributes !== undefined ? attributes : listing.attributes,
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
