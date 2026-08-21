import Link from "next/link";
import { Package } from "lucide-react";
import { currencySymbolFor } from "@/lib/countryPricing";

export interface ShopProductCardData {
  id: string;
  name: string;
  price: number;
  images: string;
  available: boolean;
  country?: string | null;
}

function firstImage(images: string): string | null {
  try {
    const arr = JSON.parse(images);
    return Array.isArray(arr) && arr.length > 0 ? arr[0] : null;
  } catch {
    return null;
  }
}

export default function ShopProductCard({ product }: { product: ShopProductCardData }) {
  const image = firstImage(product.images);
  return (
    <Link
      href={`/shop/product/${product.id}`}
      className="text-right rounded-xl overflow-hidden border border-line bg-white transition-transform hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-teal block"
    >
      <div
        className={`aspect-square flex items-center justify-center relative bg-cover bg-center bg-navy ${!product.available ? "opacity-60" : ""}`}
        style={image ? { backgroundImage: `url(${image})` } : undefined}
      >
        {!image && <Package className="w-7 h-7 text-white/85" strokeWidth={1.5} />}
        {!product.available && (
          <span className="absolute top-2 right-2 bg-ink/80 text-white text-[10px] font-bold rounded-md px-2 py-1">
            غير متوفر
          </span>
        )}
        <span className="absolute bottom-2 right-2 bg-navy-deep/85 text-white text-xs font-bold rounded-md px-2 py-1">
          {product.price} {currencySymbolFor(product.country)}
        </span>
      </div>
      <div className="p-2">
        <h4 className="text-xs font-bold text-ink truncate">{product.name}</h4>
      </div>
    </Link>
  );
}
