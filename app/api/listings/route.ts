import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { FREE_LISTINGS_LIMIT, MAX_LISTING_IMAGES, LISTING_LIFETIME_DAYS, SINGLE_LISTING_LIFETIME_DAYS, PLANS } from "@/lib/constants";
import { resolveUserId } from "@/lib/mobileAuth";
import { buildListingWhere } from "@/lib/listingWhere";
import { notifyAllUsersOfNewListing, notifySavedSearchMatches } from "@/lib/expoPush";
import { parsePhoneNumber } from "@/lib/countries";
import { isCategoryDisabled } from "@/lib/categoryStatus";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category") ?? undefined;
  const sort = searchParams.get("sort") ?? "newest";

  // Every listing only shows to users from the same country, derived from
  // the viewer's own registered phone number. Anonymous/logged-out visitors
  // default to Oman (the app's home market).
  const viewerUserId = await resolveUserId(req);
  let viewerCountry = "OM";
  if (viewerUserId) {
    const viewer = await prisma.user.findUnique({ where: { id: viewerUserId }, select: { phone: true } });
    if (viewer?.phone) viewerCountry = parsePhoneNumber(viewer.phone).country.code;
  }

  const featuredOnly = searchParams.get("featured") === "true";
  const withinHours = Number(searchParams.get("withinHours"));
  const sellerId = searchParams.get("userId");
  const where = {
    ...buildListingWhere(category, searchParams),
    // A seller's own profile page shows every listing they've posted,
    // regardless of the viewer's own country — same as opening one of their
    // listings directly by link, which was never country-gated either.
    // General browsing (no userId) stays scoped to the viewer's country.
    ...(sellerId ? { userId: sellerId } : { country: viewerCountry }),
    ...(featuredOnly ? { featured: true } : {}),
    // Backs the mobile home screen's "Latest Listings" shelf/page, which is
    // meant to be a strict last-24h feed, not just "the newest N regardless
    // of age" — a quiet Tuesday shouldn't backfill it with week-old posts.
    ...(withinHours > 0 ? { createdAt: { gte: new Date(Date.now() - withinHours * 60 * 60 * 1000) } } : {}),
  };

  const orderBy: any[] = [{ priority: "desc" as const }];
  if (sort === "price_asc") orderBy.push({ price: "asc" as const });
  else if (sort === "price_desc") orderBy.push({ price: "desc" as const });
  else orderBy.push({ createdAt: "desc" as const });

  const listings = await prisma.listing.findMany({ where, orderBy, take: 60 });
  return NextResponse.json({ listings });
}

export async function POST(req: NextRequest) {
  const userId = await resolveUserId(req);
  if (!userId) {
    return NextResponse.json({ success: false, message: "يجب تسجيل الدخول لنشر إعلان" }, { status: 401 });
  }

  const body = await req.json();
  const {
    category, title, description, price,
    location, lat, lng, fromPlace, toPlace, fromLat, fromLng, toLat, toLng,
    viaPlace, viaLat, viaLng,
    images, ownerName, ownerPhone, attributes,
  } = body;

  if (!category || !title || !description || !price) {
    return NextResponse.json({ success: false, message: "الحقول المطلوبة غير مكتملة" }, { status: 400 });
  }

  const [currentUser, listingCount, activeSubscription, unusedCredit] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.listing.count({ where: { userId } }),
    prisma.subscriber.findFirst({
      where: { userId, active: true, expiresAt: { gt: new Date() } },
      orderBy: { expiresAt: "desc" },
    }),
    prisma.listingCredit.findFirst({ where: { userId, used: false }, orderBy: { createdAt: "asc" } }),
  ]);
  if (!currentUser) {
    return NextResponse.json({ success: false, message: "المستخدم غير موجود" }, { status: 404 });
  }

  // Resolution order: free slot (first 3 ever) → active subscription (if it
  // still has quota left) → a purchased single-listing credit → nothing,
  // must buy one of the above.
  const usingFreeSlot = !activeSubscription && listingCount < FREE_LISTINGS_LIMIT;
  const plan = activeSubscription ? PLANS.find((p) => p.id === activeSubscription.planId) : undefined;
  const subscriptionHasQuota =
    !!activeSubscription && !!plan && (plan.adLimit === null || activeSubscription.listingsUsed < plan.adLimit);
  const usingSubscription = !usingFreeSlot && subscriptionHasQuota;
  const usingCredit = !usingFreeSlot && !usingSubscription && !!unusedCredit;

  if (!usingFreeSlot && !usingSubscription && !usingCredit) {
    const reason = activeSubscription && !subscriptionHasQuota
      ? "استخدمت كل إعلانات باقتك الحالية لهذه الفترة — يلزم الترقية أو شراء إطار إعلان فردي"
      : "استخدمت إعلاناتك المجانية — يلزم شراء إطار إعلان فردي أو الاشتراك بباقة للنشر";
    return NextResponse.json(
      { success: false, message: reason, code: "NEEDS_SUBSCRIPTION" },
      { status: 402 }
    );
  }

  const lifetimeDays = usingSubscription && plan
    ? plan.listingLifetimeDays
    : usingCredit
      ? SINGLE_LISTING_LIFETIME_DAYS
      : LISTING_LIFETIME_DAYS;
  const expiresAt = new Date(Date.now() + lifetimeDays * 24 * 60 * 60 * 1000);
  const featured = usingSubscription && !!plan?.featured;
  const priority = usingSubscription && !!plan?.priority;

  const sessionUserName = currentUser.name;
  const sessionUserEmail = currentUser.email;
  const posterCountry = currentUser.phone ? parsePhoneNumber(currentUser.phone).country.code : "OM";

  if (await isCategoryDisabled(category, posterCountry)) {
    return NextResponse.json({ success: false, message: "هذا القسم متوقف مؤقتًا عن استقبال إعلانات جديدة في دولتك" }, { status: 403 });
  }

  const listing = await prisma.listing.create({
    data: {
      category,
      country: posterCountry,
      title,
      description,
      price: Number(price),
      location: location || null,
      lat: typeof lat === "number" ? lat : null,
      lng: typeof lng === "number" ? lng : null,
      fromPlace: fromPlace || null,
      toPlace: toPlace || null,
      fromLat: typeof fromLat === "number" ? fromLat : null,
      fromLng: typeof fromLng === "number" ? fromLng : null,
      toLat: typeof toLat === "number" ? toLat : null,
      toLng: typeof toLng === "number" ? toLng : null,
      viaPlace: viaPlace || null,
      viaLat: typeof viaLat === "number" ? viaLat : null,
      viaLng: typeof viaLng === "number" ? viaLng : null,
      images: JSON.stringify(Array.isArray(images) ? images.slice(0, MAX_LISTING_IMAGES) : []),
      attributes: attributes && typeof attributes === "object" ? attributes : {},
      ownerName: ownerName || sessionUserName || null,
      ownerPhone: ownerPhone || null,
      ownerEmail: sessionUserEmail || null,
      userId,
      expiresAt,
      featured,
      priority,
    },
  });

  if (usingSubscription && activeSubscription) {
    await prisma.subscriber.update({
      where: { id: activeSubscription.id },
      data: { listingsUsed: { increment: 1 } },
    });
  } else if (usingCredit && unusedCredit) {
    await prisma.listingCredit.update({
      where: { id: unusedCredit.id },
      data: { used: true, usedAt: new Date() },
    });
  }

  if (usingSubscription && plan?.notifyAllUsers) {
    // Fire-and-forget — a slow or partially-failed broadcast should never
    // delay or fail the publish response itself.
    notifyAllUsersOfNewListing(listing, currentUser.name).catch((err) =>
      console.error("[push] notifyAllUsersOfNewListing failed:", err)
    );
  }
  // Independent of any plan — anyone with a matching saved search gets
  // notified, same as the featured/priority checks above being plan-gated
  // doesn't affect this.
  notifySavedSearchMatches(listing).catch((err) =>
    console.error("[push] notifySavedSearchMatches failed:", err)
  );

  return NextResponse.json({ success: true, listing });
}
