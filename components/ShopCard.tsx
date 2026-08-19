import Link from "next/link";
import { Store, MapPin, BadgeCheck } from "lucide-react";
import { SHOP_CATEGORIES } from "@/lib/constants";

export interface ShopCardData {
  id: string;
  name: string;
  location: string | null;
  coverPhoto: string | null;
  avatar: string | null;
  category: string | null;
  subscriptionActive: boolean;
  productCount: number;
}

function shopCategoryLabel(category: string | null): string | null {
  return SHOP_CATEGORIES.find((c) => c.value === category)?.label ?? null;
}

// Directory-grid card for the "محلات" category — a cover photo with the
// shop's avatar overlapping its bottom edge, like a compact Instagram
// profile preview, distinct from a normal ListingCard.
export default function ShopCard({ shop }: { shop: ShopCardData }) {
  return (
    <Link
      href={`/shop/${shop.id}`}
      className="text-right rounded-2xl overflow-hidden border border-line bg-white transition-transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-teal block"
    >
      <div className="relative h-28 bg-navy">
        {shop.coverPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shop.coverPhoto} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-teal">
            <Store className="w-8 h-8 text-white/85" strokeWidth={1.5} />
          </div>
        )}
        {shop.subscriptionActive && (
          <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-teal flex items-center justify-center">
            <BadgeCheck className="w-3.5 h-3.5 text-white" />
          </span>
        )}
        <div className="absolute -bottom-5 right-3 w-11 h-11 rounded-full border-2 border-white overflow-hidden bg-white shadow">
          {shop.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shop.avatar} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-sand">
              <Store className="w-4 h-4 text-muted" />
            </div>
          )}
        </div>
      </div>
      <div className="pt-7 pb-3 px-3 flex flex-col gap-1">
        <h3 className="font-bold text-sm text-navy truncate">{shop.name}</h3>
        {shopCategoryLabel(shop.category) && (
          <span className="text-[11px] font-semibold text-teal bg-teal/10 rounded-full px-2 py-0.5 w-fit">
            {shopCategoryLabel(shop.category)}
          </span>
        )}
        {shop.location && (
          <div className="flex items-center gap-1 text-xs text-muted">
            <MapPin className="w-3 h-3 shrink-0" />
            <span className="truncate">{shop.location}</span>
          </div>
        )}
        <span className="text-xs text-muted">{shop.productCount} منتج</span>
      </div>
    </Link>
  );
}
