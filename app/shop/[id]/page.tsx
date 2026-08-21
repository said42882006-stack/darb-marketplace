import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MapPin, ChevronLeft, BadgeCheck, Store, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SHOP_CATEGORIES } from "@/lib/constants";
import ContactPanel from "@/components/ContactPanel";
import ShopProductCard from "@/components/ShopProductCard";
import MapBlock from "@/components/MapBlock";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const shop = await prisma.shop.findUnique({ where: { id: params.id } });
  if (!shop) return { title: "المحل غير موجود — شامل" };
  return {
    title: `${shop.name} — محل على شامل`,
    description: shop.description.slice(0, 160),
    openGraph: {
      title: shop.name,
      description: shop.description.slice(0, 160),
      images: shop.coverPhoto ? [{ url: shop.coverPhoto }] : undefined,
      type: "website",
    },
  };
}

export default async function ShopPage({ params }: { params: { id: string } }) {
  const shop = await prisma.shop.findUnique({
    where: { id: params.id },
    include: {
      owner: { select: { shopSubscriptionExpiresAt: true } },
      products: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!shop) notFound();

  const subscriptionActive = !!shop.owner.shopSubscriptionExpiresAt && shop.owner.shopSubscriptionExpiresAt > new Date();

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <nav className="flex items-center gap-1.5 text-xs text-muted mb-4 flex-wrap">
        <Link href="/" className="hover:text-teal transition-colors">الرئيسية</Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <Link href="/category/shop" className="hover:text-teal transition-colors">محلات</Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="text-ink truncate">{shop.name}</span>
      </nav>

      <div className="rounded-2xl overflow-hidden border border-line bg-white">
        <div className="relative h-48 bg-navy">
          {shop.coverPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shop.coverPhoto} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-teal">
              <Store className="w-12 h-12 text-white/85" strokeWidth={1.5} />
            </div>
          )}
          <div className="absolute -bottom-9 right-6 w-20 h-20 rounded-full border-4 border-white overflow-hidden bg-white shadow">
            {shop.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shop.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-sand">
                <Store className="w-7 h-7 text-muted" />
              </div>
            )}
          </div>
        </div>

        <div className="pt-12 px-6 pb-6 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-display font-bold text-navy">{shop.name}</h1>
            {subscriptionActive && <BadgeCheck className="w-5 h-5 text-teal" />}
          </div>

          {shop.category && (
            <span className="text-xs font-semibold text-teal bg-teal/10 rounded-full px-2.5 py-1 w-fit">
              {SHOP_CATEGORIES.find((c) => c.value === shop.category)?.label ?? shop.category}
            </span>
          )}

          {shop.location && (
            <div className="flex items-center gap-1.5 text-sm text-ink">
              <MapPin className="w-4 h-4 text-teal" />
              <span>{shop.location}</span>
            </div>
          )}

          {shop.workingHours && (
            <div className="flex items-center gap-1.5 text-sm text-ink">
              <Clock className="w-4 h-4 text-teal" />
              <span>{shop.workingHours}</span>
            </div>
          )}

          {shop.lat != null && shop.lng != null && (
            <MapBlock lat={shop.lat} lng={shop.lng} label="افتح موقع المحل في خرائط جوجل" />
          )}

          <p className="text-sm leading-relaxed text-ink border-t border-line pt-4">{shop.description}</p>

          {subscriptionActive ? (
            <ContactPanel phone={shop.ownerPhone} title={shop.name} shopId={shop.id} kind="shop" />
          ) : (
            <div className="text-center text-sm font-semibold text-white bg-amber rounded-xl py-2.5">
              هذا المحل غير نشط حاليًا — اشتراك المالك منتهٍ
            </div>
          )}

          <h2 className="text-sm font-bold text-navy border-t border-line pt-4">المنتجات ({shop.products.length})</h2>
          {shop.products.length === 0 ? (
            <div className="text-center py-10 text-muted text-sm">ما فيه منتجات بهذا المحل بعد.</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {shop.products.map((p) => (
                <ShopProductCard key={p.id} product={{ id: p.id, name: p.name, price: p.price, images: p.images, available: p.available, country: shop.country }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
