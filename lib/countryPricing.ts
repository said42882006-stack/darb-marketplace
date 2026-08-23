// Real exchange rates (OMR-pegged/market rates, researched) and a fair
// economic discount multiplier per country, so subscription prices feel
// proportionate to each country's real purchasing power — not just a raw
// currency conversion, which would be unfairly expensive in weaker
// economies. Payments always actually charge in OMR via Thawani (the only
// currency it supports); the local-currency figures here are for display
// only, so the user immediately understands what they're really paying.

export interface CountryPricing {
  currency: string;
  currencySymbol: string;
  rateFromOMR: number; // 1 OMR = X of this currency (approximate, for display)
  economicMultiplier: number; // 1 = full Oman-equivalent price; lower = fair discount for weaker economies
}

export const COUNTRY_PRICING: Record<string, CountryPricing> = {
  OM: { currency: "OMR", currencySymbol: "ر.ع.", rateFromOMR: 1, economicMultiplier: 1 },
  // GCC neighbors — comparable or higher purchasing power than Oman, so no
  // discount: they pay the full Oman-equivalent price, just converted.
  SA: { currency: "SAR", currencySymbol: "ر.س", rateFromOMR: 9.75, economicMultiplier: 1 },
  AE: { currency: "AED", currencySymbol: "د.إ", rateFromOMR: 9.55, economicMultiplier: 1 },
  QA: { currency: "QAR", currencySymbol: "ر.ق", rateFromOMR: 9.47, economicMultiplier: 1 },
  KW: { currency: "KWD", currencySymbol: "د.ك", rateFromOMR: 0.806, economicMultiplier: 1 },
  BH: { currency: "BHD", currencySymbol: "د.ب", rateFromOMR: 0.978, economicMultiplier: 1 },
  // Weaker economies — discounted so the real cost matches local income
  // levels, not a mechanical currency conversion. Multipliers are set
  // relative to each country's GNI per capita (PPP, World Bank) as a share
  // of Oman's (~$39,340): Jordan ~27%, Iraq ~37%, Egypt ~46%, Yemen ~6%
  // (Yemen figure is a stale 2018 estimate — reliable post-war data isn't
  // published — and is floored well above the raw ratio so the price still
  // reflects real value rather than approaching zero).
  JO: { currency: "JOD", currencySymbol: "د.أ", rateFromOMR: 1.844, economicMultiplier: 0.3 },
  IQ: { currency: "IQD", currencySymbol: "د.ع", rateFromOMR: 3407, economicMultiplier: 0.35 },
  EG: { currency: "EGP", currencySymbol: "ج.م", rateFromOMR: 131, economicMultiplier: 0.45 },
  YE: { currency: "YER", currencySymbol: "ر.ي", rateFromOMR: 1391, economicMultiplier: 0.25 },
};

export interface LocalPrice {
  displayAmount: number; // rounded amount in the user's own currency, for display
  currency: string;
  currencySymbol: string;
  omrCharged: number; // the real amount actually charged via Thawani, in OMR
}

// basePriceOMR is the plan's normal Oman price. Returns both what to show
// the user (their own currency) and what actually gets charged (always OMR).
export function getLocalPrice(basePriceOMR: number, countryCode: string): LocalPrice {
  const pricing = COUNTRY_PRICING[countryCode] ?? COUNTRY_PRICING.OM;
  const omrCharged = Math.round(basePriceOMR * pricing.economicMultiplier * 1000) / 1000;
  const displayAmount = Math.round(omrCharged * pricing.rateFromOMR * 100) / 100;
  return { displayAmount, currency: pricing.currency, currencySymbol: pricing.currencySymbol, omrCharged };
}

// Converts an ALREADY-RESOLVED OMR amount (from lib/planPricing.ts's
// resolveOMR — override or base×multiplier, already decided) into the
// buyer's local currency for display. Deliberately does NOT touch
// economicMultiplier again — that discount is baked into omrAmount already;
// re-applying it here would silently double-discount. Use getLocalPrice
// only when you have a raw, not-yet-discounted base price.
export function formatLocalDisplay(omrAmount: number, countryCode: string): { displayAmount: number; currency: string; currencySymbol: string } {
  const pricing = COUNTRY_PRICING[countryCode] ?? COUNTRY_PRICING.OM;
  const displayAmount = Math.round(omrAmount * pricing.rateFromOMR * 100) / 100;
  return { displayAmount, currency: pricing.currency, currencySymbol: pricing.currencySymbol };
}

// A listing's price is entered and stored as-is in its own poster's local
// currency (no conversion — listings are always segmented by country, so
// two different currencies are never compared against each other). This
// just resolves the right symbol to label that number with, e.g. "ر.س" for
// a Saudi listing instead of assuming every price is Omani Rial.
export function currencySymbolFor(countryCode?: string | null): string {
  return (COUNTRY_PRICING[countryCode ?? "OM"] ?? COUNTRY_PRICING.OM).currencySymbol;
}
