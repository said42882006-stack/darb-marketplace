import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronLeft, Package, Store } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { currencySymbolFor } from "@/lib/countryPricing";
import ContactPanel from "@/components/ContactPanel";
import ListingGallery from "@/components/ListingGallery";

export const dynamic = "force-dynamic";

function parseImages(images: string): string[] {
  try {
    const arr = JSON.parse(images);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const product = await prisma.shopProduct.findUnique({ where: { id: params.id }, include: { shop: { select: { country: true } } } });
  if (!product) return { title: "المنتج غير موجود — شامل" };
  const images = parseImages(product.images);
  const title = `${product.name} — ${product.price} ${currencySymbolFor(product.shop.country)} | شامل`;
  return {
    title,
    description: product.description.slice(0, 160),
    openGraph: { title, description: product.description.slice(0, 160), images: images[0] ? [{ url: images[0] }] : undefined, type: "website" },
  };
}

export default async function ProductPage({ params }: { params: { id: string } }) {
  const product = await prisma.shopProduct.findUnique({
    where: { id: params.id },
    include: { shop: { include: { owner: { select: { shopSubscriptionExpiresAt: true } } } } },
  });
  if (!product) notFound();

  const images = parseImages(product.images);
  const shopActive = !!product.shop.owner.shopSubscriptionExpiresAt && product.shop.owner.shopSubscriptionExpiresAt > new Date();

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <nav className="flex items-center gap-1.5 text-xs text-muted mb-4 flex-wrap">
        <Link href="/" className="hover:text-teal transition-colors">الرئيسية</Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <Link href="/category/shop" className="hover:text-teal transition-colors">محلات</Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <Link href={`/shop/${product.shop.id}`} className="hover:text-teal transition-colors truncate">{product.shop.name}</Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="text-ink truncate">{product.name}</span>
      </nav>

      <div className="rounded-2xl overflow-hidden border border-line bg-white">
        {images.length > 0 ? (
          <ListingGallery images={images} />
        ) : (
          <div className="h-64 flex items-center justify-center bg-teal">
            <Package className="w-14 h-14 text-white/85" strokeWidth={1.5} />
          </div>
        )}

        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-teal font-num">{product.price}</span>
              <span className="text-sm text-muted">{currencySymbolFor(product.shop.country)}</span>
            </div>
            {!product.available && (
              <span className="text-xs font-bold text-white bg-ink/80 rounded-full px-3 py-1">غير متوفر حاليًا</span>
            )}
          </div>

          <h1 className="text-xl font-display font-bold text-navy">{product.name}</h1>

          <Link
            href={`/shop/${product.shop.id}`}
            className="flex items-center gap-2 rounded-xl border border-line bg-sand px-3 py-2 hover:border-teal transition-colors w-fit"
          >
            <div className="w-7 h-7 rounded-full overflow-hidden bg-white shrink-0 flex items-center justify-center">
              {product.shop.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.shop.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                <Store className="w-3.5 h-3.5 text-muted" />
              )}
            </div>
            <span className="text-sm font-bold text-ink">{product.shop.name}</span>
            <span className="text-xs text-teal">زيارة المحل ←</span>
          </Link>

          <h2 className="text-sm font-bold text-navy border-t border-line pt-4">كل التفاصيل</h2>
          <p className="text-sm leading-relaxed text-ink">{product.description}</p>

          {shopActive ? (
            <ContactPanel phone={product.shop.ownerPhone} title={product.name} shopId={product.shop.id} kind="product" />
          ) : (
            <div className="text-center text-sm font-semibold text-white bg-amber rounded-xl py-2.5">
              هذا المحل غير نشط حاليًا — اشتراك المالك منتهٍ
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
