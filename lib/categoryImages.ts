// Every URL below was individually verified via web search + fetch to confirm
// it's a standard (non-Unsplash+/premium) photo, explicitly "Free to use
// under the Unsplash License" — free for commercial use, no attribution
// required. See https://unsplash.com/license.
const IMG = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=82`;

export const CATEGORY_IMAGES: Record<string, string> = {
  real_estate: IMG("photo-1580587771525-78b9dba3b914"), // modern house exterior
  land: IMG("photo-1461175827210-5ceac3e39dd2"), // aerial land plot
  chalets: IMG("photo-1618140052121-39fc6db33972"), // wooden mountain cabin
  resorts: IMG("photo-1700457551715-1a841c35c0f3"), // beach resort pool
  hotels: IMG("photo-1621293954908-907159247fc8"), // modern hotel lobby
  cars: IMG("photo-1716702528916-18c7a8c1ecde"), // car showroom
  bikes: IMG("photo-1784194753814-7a4df0fb0ecf"), // motorcycle
  boats: IMG("photo-1561728130-afd430af0493"), // boat on ocean
  mandoob: IMG("photo-1617347454431-f49d7ff5c3b1"), // delivery motorcycle
  transport: IMG("photo-1601584115197-04ecc0da31d7"), // cargo truck
  cranes: IMG("photo-1703130931523-5113aa0d4c3c"), // flatbed tow truck
  heavy_equipment: IMG("photo-1495036019936-220b29b930ea"), // excavator
  caravan: IMG("photo-1592351763700-b9b35a6465ea"), // RV/caravan
  shop: IMG("photo-1523368749929-6b2bf370dbf8"), // colorful boutique storefront exterior
  other: IMG("photo-1760625345932-448b852afdf9"), // flea market / assorted items
};
