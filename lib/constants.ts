export type CategoryId =
  | "real_estate" | "land" | "chalets" | "resorts" | "hotels"
  | "cars" | "bikes" | "boats"
  | "mandoob" | "transport" | "cranes" | "heavy_equipment" | "caravan"
  | "shop"
  | "other";

export interface CategoryDef {
  id: CategoryId;
  label: string;
  labelEn: string;
  labelSingular: string;
  unit: string;
  unitEn: string;
  isRoute: boolean; // true => uses from/to instead of a single location
  hasWaypoint?: boolean; // adds a third "passing through" point between departure and destination
  gradient: string;
  // A shop category isn't a list of individual Listing rows — it's a
  // directory of Shop storefronts, each with its own product catalog. See
  // app/category/[slug]/page.tsx and app/shop/[id]/page.tsx.
  isShop?: boolean;
}

export const CATEGORIES: CategoryDef[] = [
  { id: "real_estate", label: "عقارات", labelEn: "Real Estate", labelSingular: "عقار", unit: "لليلة", unitEn: "/ night", isRoute: false, gradient: "linear-gradient(135deg,#2F6F6B,#1B2A4A)" },
  { id: "land", label: "أراضٍ", labelEn: "Land", labelSingular: "أرض", unit: "لليوم", unitEn: "/ day", isRoute: false, gradient: "linear-gradient(135deg,#6E8F3E,#25381A)" },
  { id: "chalets", label: "شاليهات", labelEn: "Chalets", labelSingular: "شاليه", unit: "لليلة", unitEn: "/ night", isRoute: false, gradient: "linear-gradient(135deg,#3E8F82,#173B39)" },
  { id: "resorts", label: "منتجعات", labelEn: "Resorts", labelSingular: "منتجع", unit: "لليلة", unitEn: "/ night", isRoute: false, gradient: "linear-gradient(135deg,#2A5A8C,#12233D)" },
  { id: "hotels", label: "فنادق", labelEn: "Hotels", labelSingular: "فندق", unit: "لليلة", unitEn: "/ night", isRoute: false, gradient: "linear-gradient(135deg,#4A5A8C,#161C38)" },
  { id: "cars", label: "سيارات", labelEn: "Cars", labelSingular: "سيارة", unit: "لليوم", unitEn: "/ day", isRoute: false, gradient: "linear-gradient(135deg,#C98A3E,#7A4F1E)" },
  { id: "bikes", label: "دراجات", labelEn: "Bikes", labelSingular: "دراجة", unit: "لليوم", unitEn: "/ day", isRoute: false, gradient: "linear-gradient(135deg,#3E8F6B,#153B2A)" },
  { id: "boats", label: "قوارب", labelEn: "Boats", labelSingular: "قارب", unit: "لليوم", unitEn: "/ day", isRoute: false, gradient: "linear-gradient(135deg,#2A6E8C,#0E2C3A)" },
  { id: "mandoob", label: "مندوب ومشاوير", labelEn: "Errand Agent", labelSingular: "مندوب", unit: "للمهمة", unitEn: "/ task", isRoute: true, hasWaypoint: true, gradient: "linear-gradient(135deg,#4A6E8A,#16283A)" },
  { id: "transport", label: "نقل عام", labelEn: "General Transport", labelSingular: "خدمة نقل", unit: "للرحلة", unitEn: "/ trip", isRoute: true, hasWaypoint: true, gradient: "linear-gradient(135deg,#8A6A2F,#3A2C10)" },
  { id: "cranes", label: "رافعات ونش سيارات", labelEn: "Tow Trucks & Car Cranes", labelSingular: "رافعة", unit: "للرحلة", unitEn: "/ trip", isRoute: true, gradient: "linear-gradient(135deg,#B5651D,#4A2A0C)" },
  { id: "heavy_equipment", label: "معدات ثقيلة", labelEn: "Heavy Equipment", labelSingular: "معدة", unit: "لليوم", unitEn: "/ day", isRoute: false, gradient: "linear-gradient(135deg,#6B6B4A,#2A2A1B)" },
  { id: "caravan", label: "كرفان", labelEn: "Caravan", labelSingular: "كرفان", unit: "لليوم", unitEn: "/ day", isRoute: false, gradient: "linear-gradient(135deg,#8C6E4A,#3A2C18)" },
  { id: "shop", label: "محلات", labelEn: "Shops", labelSingular: "محل", unit: "", unitEn: "", isRoute: false, isShop: true, gradient: "linear-gradient(135deg,#2F6F6B,#0F3230)" },
  { id: "other", label: "أخرى", labelEn: "Other", labelSingular: "عنصر", unit: "لليوم", unitEn: "/ day", isRoute: false, gradient: "linear-gradient(135deg,#6B6B6B,#2B2B2B)" },
];

export const CATEGORY_MAP: Record<string, CategoryDef> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
);

export function categoryLabel(c: CategoryDef, locale: "ar" | "en") {
  return locale === "en" ? c.labelEn : c.label;
}
export function categoryUnit(c: CategoryDef, locale: "ar" | "en") {
  return locale === "en" ? c.unitEn : c.unit;
}

export const FREE_LISTINGS_LIMIT = 3;
export const MAX_LISTING_IMAGES = 100;
export const LISTING_LIFETIME_DAYS = 14; // default lifetime for free-slot listings

// "إطار" — a one-time single-listing purchase (not a subscription). Buys
// exactly one additional listing, valid for a week from the moment it's
// published, with none of the subscription-tier perks (no featured badge,
// no priority placement).
export const SINGLE_LISTING_PRICE_OMR = 1;
export const SINGLE_LISTING_LIFETIME_DAYS = 7;

export interface Plan {
  id: "basic" | "pro" | "unlimited";
  name: string;
  nameEn: string;
  monthlyPriceOMR: number;
  yearlyPriceOMR: number; // discounted vs. monthlyPriceOMR * 12
  adLimit: number | null; // max new listings per subscription period — null = unlimited
  listingLifetimeDays: number; // how long each listing published under this plan stays live
  featured: boolean; // listings get the "مميز" badge
  priority: boolean; // listings are boosted to the top of search/category results
  notifyAllUsers: boolean; // every app user gets a push notification when a listing goes up
  features: string[];
  featuresEn: string[];
  popular?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: "basic",
    name: "الأساسية",
    nameEn: "Basic",
    monthlyPriceOMR: 5,
    yearlyPriceOMR: 50,
    adLimit: 30,
    listingLifetimeDays: 7,
    featured: false,
    priority: false,
    notifyAllUsers: false,
    features: [
      "٣٠ إعلانًا خلال فترة الاشتراك",
      "كل إعلان يبقى منشورًا أسبوعًا كاملًا من تاريخ نشره",
      "دعم فني ذو أولوية عبر المحادثة",
    ],
    featuresEn: [
      "30 listings during your subscription",
      "Each listing stays live for a full week from publish",
      "Priority support via chat",
    ],
  },
  {
    id: "pro",
    name: "المميزة",
    nameEn: "Pro",
    monthlyPriceOMR: 9,
    yearlyPriceOMR: 90,
    adLimit: 60,
    listingLifetimeDays: 14,
    featured: true,
    priority: true,
    notifyAllUsers: false,
    popular: true,
    features: [
      "٦٠ إعلانًا خلال فترة الاشتراك",
      "كل إعلان يبقى منشورًا أسبوعين كاملين من تاريخ نشره",
      'شارة "مميز" على كل إعلاناتك',
      "أولوية ظهور في نتائج البحث وصفحات الأقسام",
    ],
    featuresEn: [
      "60 listings during your subscription",
      "Each listing stays live for a full 2 weeks from publish",
      'A "Featured" badge on every listing',
      "Priority placement in search and category results",
    ],
  },
  {
    id: "unlimited",
    name: "الاحترافية",
    nameEn: "Professional",
    monthlyPriceOMR: 15,
    yearlyPriceOMR: 150,
    adLimit: null,
    listingLifetimeDays: 30,
    featured: true,
    priority: true,
    notifyAllUsers: true,
    features: [
      "إعلانات غير محدودة خلال فترة الاشتراك",
      "كل إعلان يبقى منشورًا شهرًا كاملًا من تاريخ نشره",
      'شارة "مميز" على كل إعلاناتك',
      "أولوية ظهور في نتائج البحث وصفحات الأقسام",
      "إشعار فوري لكل مستخدمي التطبيق عند نشر إعلانك",
    ],
    featuresEn: [
      "Unlimited listings during your subscription",
      "Each listing stays live for a full month from publish",
      'A "Featured" badge on every listing',
      "Priority placement in search and category results",
      "Every app user gets a push notification when you publish",
    ],
  },
];

// A single, separate subscription for owning a "محل" storefront profile —
// independent of the listing PLANS above (gated by User.shopSubscriptionExpiresAt,
// not a Subscriber row). Prices mirror the mobile app's lib/constants.ts —
// keep both in sync if you change them.
export const SHOP_PLAN = {
  id: "shop" as const,
  name: "اشتراك المحلات",
  nameEn: "Shop Subscription",
  monthlyPriceOMR: 12,
  yearlyPriceOMR: 120,
  maxProducts: 100,
  features: [
    "أول شهر مجانًا لكل مشترك جديد",
    "صفحة محل خاصة بك بتصميم شبيه بصفحات انستقرام",
    "عرض حتى ١٠٠ منتج، مع كل التفاصيل تحت كل منتج",
    "صورة غلاف وشعار وموقع ووصف وساعات عمل لمحلك",
    "اتصال وواتساب ودردشة مباشرة من صفحة المحل",
    "ظهور محلك ضمن قسم \"محلات\" لكل مستخدمي التطبيق",
  ],
  featuresEn: [
    "First month free for every new subscriber",
    "Your own shop page, styled like an Instagram profile",
    "List up to 100 products, with full details under each",
    "Cover photo, logo, location, description, and working hours",
    "Call, WhatsApp, and direct chat from your shop page",
    "Your shop appears in the \"Shops\" category to every app user",
  ],
};

// A broad shop type — not a fixed attribute schema (a shop can carry any mix
// of goods), just enough for a browsing customer to tell at a glance what
// kind of shop it is before opening the page.
export const SHOP_CATEGORIES = [
  { value: "clothing", label: "ملابس وأزياء", labelEn: "Clothing & Fashion" },
  { value: "electronics", label: "إلكترونيات وأجهزة", labelEn: "Electronics & Devices" },
  { value: "home", label: "أدوات منزلية", labelEn: "Home Goods" },
  { value: "beauty", label: "مستحضرات تجميل وعناية", labelEn: "Beauty & Care" },
  { value: "food", label: "مواد غذائية", labelEn: "Food & Groceries" },
  { value: "gifts", label: "هدايا وتحف", labelEn: "Gifts & Antiques" },
  { value: "accessories", label: "إكسسوارات ومجوهرات", labelEn: "Accessories & Jewelry" },
  { value: "furniture", label: "أثاث وديكور", labelEn: "Furniture & Decor" },
  { value: "sports", label: "رياضة ولياقة", labelEn: "Sports & Fitness" },
  { value: "other", label: "أخرى", labelEn: "Other" },
] as const;
