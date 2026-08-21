import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { MapPin, Clock, ChevronLeft, Eye, Check } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CATEGORY_MAP } from "@/lib/constants";
import { CATEGORY_ICONS } from "@/lib/categoryIcons";
import { relativeTimeAr } from "@/lib/relativeTime";
import { CATEGORY_FIELDS, fieldOptionLabel } from "@/lib/categoryFields";
import { getCarSpecs } from "@/lib/carLabels";
import { logoUrlFor } from "@/lib/carLogos";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getRegionsForCountry, getCitiesForCountry } from "@/lib/countryLocations";
import { parsePhoneNumber } from "@/lib/countries";
import { currencySymbolFor } from "@/lib/countryPricing";
import Badge from "@/components/Badge";
import RouteLine from "@/components/RouteLine";
import ContactPanel from "@/components/ContactPanel";
import MapBlock from "@/components/MapBlock";
import SimilarListings from "@/components/SimilarListings";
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
  const listing = await prisma.listing.findUnique({ where: { id: params.id } });
  if (!listing) return { title: "الإعلان غير موجود — شامل" };

  const cat = CATEGORY_MAP[listing.category];
  const images = parseImages(listing.images);
  const title = `${listing.title} — ${listing.price} ${currencySymbolFor(listing.country)} ${cat?.unit ?? ""} | شامل`;
  const description = listing.description.slice(0, 160);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: images[0] ? [{ url: images[0] }] : undefined,
      type: "website",
    },
    twitter: {
      card: images[0] ? "summary_large_image" : "summary",
      title,
      description,
      images: images[0] ? [images[0]] : undefined,
    },
  };
}

export default async function ListingPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const viewerPhone = (session?.user as any)?.phone as string | undefined;
  const countryCode = viewerPhone ? parsePhoneNumber(viewerPhone).country.code : "OM";
  const REGIONS = getRegionsForCountry(countryCode);
  const CITIES = getCitiesForCountry(countryCode);

  const listing = await prisma.listing.update({
    where: { id: params.id },
    data: { views: { increment: 1 } },
  }).catch(() => null);
  if (!listing) notFound();

  const cat = CATEGORY_MAP[listing.category];
  const Icon = CATEGORY_ICONS[listing.category as keyof typeof CATEGORY_ICONS] ?? CATEGORY_ICONS.other;
  const images = parseImages(listing.images);
  const isExpired = !!listing.expiresAt && listing.expiresAt < new Date();
  const daysLeft = listing.expiresAt
    ? Math.max(0, Math.ceil((listing.expiresAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000)))
    : null;

  const attrs = listing.attributes && typeof listing.attributes === "object"
    ? (listing.attributes as Record<string, string | number>)
    : {};

  const carSpecs = listing.category === "cars" ? getCarSpecs(listing.attributes) : [];
  const carLogoUrl = listing.category === "cars" ? logoUrlFor(String(attrs.make ?? "")) : undefined;

  const fields = CATEGORY_FIELDS[listing.category as keyof typeof CATEGORY_FIELDS];
  const genericFieldSpecs = fields
    ? fields
        .filter((f) => f.type !== "multi_select")
        .map((f) => {
          const raw = attrs[f.key];
          if (raw === undefined || raw === null || raw === "") return null;
          const value = f.type === "select" ? fieldOptionLabel(f, String(raw)) ?? String(raw) : `${raw}${f.unit ? ` ${f.unit}` : ""}`;
          return { label: f.label, value: String(value) };
        })
        .filter((s): s is { label: string; value: string } => !!s)
    : [];

  const amenitiesField = fields?.find((f) => f.type === "multi_select");
  const amenitiesRaw = amenitiesField ? attrs[amenitiesField.key] : undefined;
  const amenitiesValues: string[] = Array.isArray(amenitiesRaw) ? (amenitiesRaw as unknown as string[]) : [];
  const amenitiesList = amenitiesValues
    .map((v) => amenitiesField?.options?.find((o) => o.value === v)?.label)
    .filter((l): l is string => !!l);

  const regionCitySpecs = (() => {
    if (listing.category === "cars") return [];
    const a = attrs as Record<string, string>;
    const specs: { label: string; value: string }[] = [];
    const addPair = (regionKey: string, cityKey: string, regionLabel: string, cityLabel: string) => {
      const rLabel = REGIONS.find((r) => r.value === a[regionKey])?.label;
      if (rLabel) specs.push({ label: regionLabel, value: rLabel });
      if (a[regionKey] && a[cityKey]) {
        const cLabel = (CITIES[a[regionKey]] ?? []).find((c) => c.value === a[cityKey])?.label;
        if (cLabel) specs.push({ label: cityLabel, value: cLabel });
      }
    };
    if (listing.category === "mandoob") {
      addPair("from_region", "from_city", "منطقة الانطلاق", "مدينة الانطلاق");
      addPair("to_region", "to_city", "منطقة الوصول", "مدينة الوصول");
      const additionalCities = attrs.additional_cities;
      if (Array.isArray(additionalCities) && additionalCities.length > 0) {
        specs.push({ label: "مدن إضافية يخدمها", value: (additionalCities as string[]).join("، ") });
      }
    } else {
      addPair("region", "city", "المنطقة", "المدينة");
    }
    return specs;
  })();

  const fullSpecs = [...carSpecs, ...genericFieldSpecs, ...regionCitySpecs];

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-muted mb-4 flex-wrap">
        <Link href="/" className="hover:text-teal transition-colors">الرئيسية</Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <Link href={`/category/${cat.id}`} className="hover:text-teal transition-colors">{cat.label}</Link>
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="text-ink truncate">{listing.title}</span>
      </nav>

      <div className="rounded-2xl overflow-hidden border border-line bg-white">
        {images.length > 0 ? (
          <ListingGallery images={images} />
        ) : (
          <div
            className="h-64 flex items-center justify-center relative"
            style={{ backgroundImage: cat.gradient }}
          >
            <Icon className="w-14 h-14 text-white/85" strokeWidth={1.5} />
          </div>
        )}

        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge tone="teal">{cat.label}</Badge>
            {listing.featured && !isExpired && <Badge tone="amber">مميز</Badge>}
            {isExpired ? (
              <Badge tone="amber">انتهت مدة الإعلان</Badge>
            ) : (
              daysLeft !== null && (
                <span className="inline-flex items-center gap-1 text-xs text-muted">
                  <Clock className="w-3.5 h-3.5" />
                  ينتهي خلال {daysLeft} يوم
                </span>
              )
            )}
            <span className="text-xs text-muted mr-auto">{relativeTimeAr(listing.createdAt)}</span>
            {typeof listing.views === "number" && (
              <span className="inline-flex items-center gap-1 text-xs text-muted">
                <Eye className="w-3 h-3" />
                {listing.views}
              </span>
            )}
          </div>

          {/* Price — prominent, OpenSooq-style */}
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-teal font-num">{listing.price}</span>
            <span className="text-sm text-muted">{currencySymbolFor(listing.country)} {cat.unit}</span>
          </div>

          <div className="flex items-center gap-2">
            {carLogoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={carLogoUrl} alt="" className="w-8 h-8 rounded-full object-contain bg-white border border-line p-1" />
            )}
            <h1 className="text-xl font-display font-bold text-navy">{listing.title}</h1>
          </div>

          {cat.isRoute ? (
            <RouteLine from={listing.fromPlace ?? ""} via={listing.viaPlace ?? undefined} to={listing.toPlace ?? ""} />
          ) : (
            <div className="flex items-center gap-1.5 text-sm text-ink">
              <MapPin className="w-4 h-4 text-teal" />
              <span>{listing.location}</span>
            </div>
          )}

          <p className="text-sm leading-relaxed text-ink border-t border-line pt-4">{listing.description}</p>

          {fullSpecs.length > 0 && (
            <>
              <h2 className="text-sm font-bold text-navy border-t border-line pt-4">كل التفاصيل</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {fullSpecs.map((s) => (
                  <div key={s.label} className="rounded-lg bg-sand px-3 py-2">
                    <p className="text-[11px] text-muted">{s.label}</p>
                    <p className="text-sm font-bold text-ink">{s.value}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {amenitiesList.length > 0 && (
            <>
              <h2 className="text-sm font-bold text-navy border-t border-line pt-4">ما يوفره هذا المكان</h2>
              <div className="flex flex-wrap gap-2">
                {amenitiesList.map((label) => (
                  <span key={label} className="inline-flex items-center gap-1.5 text-xs text-ink bg-sand rounded-full px-3 py-1.5">
                    <Check className="w-3.5 h-3.5 text-teal" />
                    {label}
                  </span>
                ))}
              </div>
            </>
          )}

          {listing.lat && listing.lng && (
            <MapBlock lat={listing.lat} lng={listing.lng} label="افتح الموقع في خرائط جوجل" />
          )}
          {cat.isRoute && listing.fromLat && listing.fromLng && (
            <MapBlock lat={listing.fromLat} lng={listing.fromLng} label="افتح موقع الانطلاق في خرائط جوجل" />
          )}
          {cat.isRoute && listing.viaLat && listing.viaLng && (
            <MapBlock lat={listing.viaLat} lng={listing.viaLng} label="افتح نقطة المرور في خرائط جوجل" />
          )}
          {cat.isRoute && listing.toLat && listing.toLng && (
            <MapBlock lat={listing.toLat} lng={listing.toLng} label="افتح الوجهة النهائية في خرائط جوجل" />
          )}

          {isExpired ? (
            <p className="text-sm text-center text-muted rounded-xl border border-line p-3">
              انتهت مدة نشر هذا الإعلان.
            </p>
          ) : (
            <ContactPanel phone={listing.ownerPhone} title={listing.title} listingId={listing.id} />
          )}
        </div>
      </div>

      <div className="mt-6">
        <SimilarListings category={listing.category} excludeId={listing.id} />
      </div>
    </div>
  );
}
