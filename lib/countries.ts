export interface CountryCode {
  code: string; // ISO region
  dialCode: string; // e.g. "+968"
  name: string;
  flag: string;
  placeholder: string; // matches the real starting digit(s) of that country's mobile numbers
}

export const NEIGHBOR_COUNTRIES: CountryCode[] = [
  { code: "OM", dialCode: "+968", name: "عُمان", flag: "🇴🇲", placeholder: "9xxxxxxx" },
  { code: "SA", dialCode: "+966", name: "السعودية", flag: "🇸🇦", placeholder: "5xxxxxxxx" },
  { code: "AE", dialCode: "+971", name: "الإمارات", flag: "🇦🇪", placeholder: "5xxxxxxxx" },
  { code: "QA", dialCode: "+974", name: "قطر", flag: "🇶🇦", placeholder: "3xxxxxxx" },
  { code: "KW", dialCode: "+965", name: "الكويت", flag: "🇰🇼", placeholder: "5xxxxxxx" },
  { code: "BH", dialCode: "+973", name: "البحرين", flag: "🇧🇭", placeholder: "3xxxxxxx" },
  { code: "YE", dialCode: "+967", name: "اليمن", flag: "🇾🇪", placeholder: "7xxxxxxxx" },
  { code: "JO", dialCode: "+962", name: "الأردن", flag: "🇯🇴", placeholder: "7xxxxxxxx" },
  { code: "IQ", dialCode: "+964", name: "العراق", flag: "🇮🇶", placeholder: "7xxxxxxxxx" },
  { code: "EG", dialCode: "+20", name: "مصر", flag: "🇪🇬", placeholder: "1xxxxxxxxx" },
];

export const DEFAULT_COUNTRY = NEIGHBOR_COUNTRIES[0]; // Oman

// Splits a saved E.164 number (e.g. "+96891234567") back into its country
// and local digits, so an existing account's phone can be loaded into the
// same country-picker UI used at registration. Falls back to Oman if the
// prefix isn't one of our supported countries.
export function parsePhoneNumber(fullPhone: string): { country: CountryCode; localNumber: string } {
  const digits = fullPhone.replace(/\D/g, "");
  const match = NEIGHBOR_COUNTRIES.find((c) => digits.startsWith(c.dialCode.replace("+", "")));
  if (match) {
    return { country: match, localNumber: digits.slice(match.dialCode.length - 1) };
  }
  return { country: DEFAULT_COUNTRY, localNumber: digits.replace(/^968/, "") };
}
