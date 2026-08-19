"use client";

import { useSession } from "next-auth/react";
import { getRegionsForCountry, getCitiesForCountry } from "@/lib/countryLocations";
import { parsePhoneNumber } from "@/lib/countries";

export interface RegionCityValue {
  region?: string;
  city?: string;
}

const inputCls = "mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal bg-white";
const labelCls = "text-sm font-medium text-ink flex-1";

export default function RegionCityField({
  value,
  onChange,
  regionLabel = "المنطقة",
  cityLabel = "المدينة/الولاية",
}: {
  value: RegionCityValue;
  onChange: (v: RegionCityValue) => void;
  regionLabel?: string;
  cityLabel?: string;
}) {
  const { data: session } = useSession();
  const phone = (session?.user as any)?.phone as string | undefined;
  const countryCode = phone ? parsePhoneNumber(phone).country.code : "OM";
  const REGIONS = getRegionsForCountry(countryCode);
  const CITIES = getCitiesForCountry(countryCode);
  const cityOptions = value.region ? CITIES[value.region] ?? [] : [];

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <label className={labelCls}>
        {regionLabel}
        <select
          value={value.region ?? ""}
          onChange={(e) => onChange({ region: e.target.value || undefined, city: undefined })}
          className={inputCls}
        >
          <option value="">— اختر —</option>
          {REGIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
      <label className={labelCls}>
        {cityLabel}
        <select
          value={value.city ?? ""}
          onChange={(e) => onChange({ ...value, city: e.target.value || undefined })}
          disabled={!value.region}
          className={inputCls + " disabled:opacity-50"}
        >
          <option value="">— اختر —</option>
          {cityOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
    </div>
  );
}
