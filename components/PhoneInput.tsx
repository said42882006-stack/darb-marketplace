"use client";

import { useState, useRef, useEffect } from "react";
import { Phone, ChevronDown } from "lucide-react";
import { NEIGHBOR_COUNTRIES, CountryCode } from "@/lib/countries";

// Flag emoji don't render reliably on Windows browsers, so we use small
// flag images from flagcdn.com (keyed by the same ISO code) instead.
const flagUrl = (code: string) => `https://flagcdn.com/24x18/${code.toLowerCase()}.png`;

export default function PhoneInput({
  localNumber,
  onChangeLocalNumber,
  country,
  onChangeCountry,
}: {
  localNumber: string;
  onChangeLocalNumber: (v: string) => void;
  country: CountryCode;
  onChangeCountry: (c: CountryCode) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 min-w-0 flex items-center gap-2 rounded-lg border border-line px-3 py-2 focus-within:ring-2 focus-within:ring-teal">
        <Phone className="w-4 h-4 text-muted shrink-0" />
        <input
          required
          value={localNumber}
          onChange={(e) => onChangeLocalNumber(e.target.value)}
          placeholder={country.placeholder}
          className="flex-1 min-w-0 text-sm focus:outline-none"
        />
      </div>

      <div className="relative shrink-0" ref={ref}>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-2 text-sm font-bold text-ink hover:border-teal transition-colors"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={flagUrl(country.code)} alt="" className="w-5 h-[15px] rounded-[2px] object-cover" />
          <span>{country.dialCode}</span>
          <ChevronDown className="w-3.5 h-3.5 text-muted" />
        </button>

        {open && (
          <div className="absolute left-0 top-full mt-1 w-56 max-h-72 overflow-y-auto rounded-xl border border-line bg-white shadow-lg z-20 animate-fadeIn">
            {NEIGHBOR_COUNTRIES.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => { onChangeCountry(c); setOpen(false); }}
                className={`w-full flex items-center gap-2 px-3 py-2 text-sm text-right hover:bg-sand transition-colors ${
                  c.code === country.code ? "bg-sand font-bold" : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={flagUrl(c.code)} alt="" className="w-5 h-[15px] rounded-[2px] object-cover shrink-0" />
                <span className="flex-1">{c.name}</span>
                <span className="text-muted">{c.dialCode}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
