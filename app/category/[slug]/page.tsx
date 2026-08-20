import Link from "next/link";
import { ChevronLeft, Search } from "lucide-react";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CATEGORY_MAP } from "@/lib/constants";
import { CATEGORY_IMAGES } from "@/lib/categoryImages";
import { buildListingWhere } from "@/lib/listingWhere";
import { parsePhoneNumber } from "@/lib/countries";
import CategoryNav from "@/components/CategoryNav";
import Filters from "@/components/Filters";
import ListingCard from "@/components/ListingCard";
import ShopCard from "@/components/ShopCard";

export const dynamic = "force-dynamic";

// A "محل" isn't a list of individual listings — it's a directory of
// storefronts, each opening into its own Instagram-style profile page (see
// app/shop/[id]/page.tsx). Rendered inline here (rather than a full early
// return) so it still gets the same breadcrumb/hero/CategoryNav chrome as
// every other category page.
async function ShopDirectory({ category, q }: { category: (typeof CATEGORY_MAP)[string]; q?: string }) {
  const now = new Date();
  // Mirrors buildListingWhere's expiresAt filter — a lapsed subscription
  // shouldn't leave the shop in the public directory forever.
  const shops = await prisma.shop.findMany({
    where: {
      owner: { shopSubscriptionExpiresAt: { gt: now } },
      ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
    },
    include: { owner: { select: { shopSubscriptionExpiresAt: true } }, _count: { select: { products: true } } },
    orderBy: { createdAt: "desc" },
    take: 60,
  });

  return (
    <>
      <form method="get" className="flex items-center gap-2 rounded-2xl p-2 shadow-sm bg-white border border-line">
        <Search className="w-5 h-5 mr-1 text-muted shrink-0" />
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="ابحث عن محل بالاسم..."
          className="flex-1 bg-transparent text-sm focus:outline-none py-2"
        />
        <button type="submit" className="shrink-0 rounded-xl px-4 py-2 text-sm font-bold bg-navy text-white hover:bg-navy-deep transition-colors">
          بحث
        </button>
      </form>

      <p className="text-sm text-muted">{shops.length} محل متاح</p>
      {shops.length === 0 ? (
        <div className="text-center py-16 text-muted">{q ? "ما فيه محلات تطابق بحثك." : "ما فيه محلات مسجّلة بعد."}</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {shops.map((s) => (
            <ShopCard
              key={s.id}
              shop={{
                id: s.id, name: s.name, location: s.location, coverPhoto: s.coverPhoto, avatar: s.avatar, category: s.category,
                subscriptionActive: !!s.owner.shopSubscriptionExpiresAt && s.owner.shopSubscriptionExpiresAt > now,
                productCount: s._count.products,
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { [key: string]: string | undefined };
}) {
  const category = CATEGORY_MAP[params.slug];
  if (!category) notFound();

  const { sort } = searchParams;

  // A shop category has no Listing rows at all — skip the listing-specific
  // lookups entirely (ShopDirectory below runs its own query).
  let listings: Awaited<ReturnType<typeof prisma.listing.findMany>> = [];
  if (!category.isShop) {
    // Every listing only shows to users from the same country, derived from
    // the viewer's own registered phone number. Logged-out visitors default
    // to Oman (the app's home market).
    const session = await getServerSession(authOptions);
    let viewerCountry = "OM";
    if ((session?.user as any)?.id) {
      const viewer = await prisma.user.findUnique({ where: { id: (session!.user as any).id }, select: { phone: true } });
      if (viewer?.phone) viewerCountry = parsePhoneNumber(viewer.phone).country.code;
    }

    // buildListingWhere expects a URLSearchParams-like getter — searchParams
    // here is a plain object, so wrap it.
    const paramsGetter = { get: (key: string) => searchParams[key] ?? null };
    const where = { ...buildListingWhere(category.id, paramsGetter), country: viewerCountry };

    const orderBy: any[] = [{ priority: "desc" as const }];
    if (sort === "price_asc") orderBy.push({ price: "asc" as const });
    else if (sort === "price_desc") orderBy.push({ price: "desc" as const });
    else orderBy.push({ createdAt: "desc" as const });

    listings = await prisma.listing.findMany({ where, orderBy, take: 60 });
  }

  return (
    <div key={category.id} className="max-w-6xl mx-auto px-4 py-6 flex flex-col gap-5 animate-fadeIn">
      <nav className="flex items-center gap-1.5 text-xs text-muted">
        <Link href="/" className="hover:text-teal transition-colors">الرئيسية</Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="text-ink">{category.label}</span>
      </nav>

      <div className="relative overflow-hidden rounded-2xl min-h-[220px] flex flex-col">
        {CATEGORY_IMAGES[category.id] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={category.id}
            src={CATEGORY_IMAGES[category.id]}
            alt=""
            className="absolute inset-0 w-full h-full object-cover animate-heroFadeScale"
          />
        )}
        <div className={`relative flex-1 flex flex-col justify-between ${CATEGORY_IMAGES[category.id] ? "bg-gradient-to-t from-navy/55 via-navy/15 to-transparent" : ""} px-4 pt-6 pb-3`}>
          <h1 className={`text-2xl font-display font-bold ${CATEGORY_IMAGES[category.id] ? "text-white drop-shadow" : "text-navy"}`}>{category.label}</h1>
          <CategoryNav active={category.id} variant={CATEGORY_IMAGES[category.id] ? "overlay" : "solid"} />
        </div>
      </div>

      {category.isShop ? (
        <ShopDirectory category={category} q={searchParams.q} />
      ) : (
        <>
          <Filters category={category} searchParams={searchParams} />

          <p className="text-sm text-muted">{listings.length} إعلان متاح</p>

          {listings.length === 0 ? (
            <div className="text-center py-16 text-muted">لا توجد إعلانات مطابقة لهذا البحث حالياً.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {listings.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
