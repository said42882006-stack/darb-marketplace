"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { CategoryDef } from "@/lib/constants";
import { CATEGORY_FIELDS } from "@/lib/categoryFields";
import CategoryFieldsForm, { FieldValues } from "./CategoryFieldsForm";
import CarAttributeFields, { CarAttributeValues } from "./CarAttributeFields";
import RegionCityField, { RegionCityValue } from "./RegionCityField";

export default function Filters({
  category,
  searchParams,
}: {
  category: CategoryDef;
  searchParams: { [key: string]: string | undefined };
}) {
  const router = useRouter();
  const pathname = usePathname();

  const fields = CATEGORY_FIELDS[category.id as keyof typeof CATEGORY_FIELDS];
  const isCars = category.id === "cars";

  const [showFilters, setShowFilters] = useState(false);
  const [q, setQ] = useState(searchParams.q ?? "");
  const [min, setMin] = useState(searchParams.min ?? "");
  const [max, setMax] = useState(searchParams.max ?? "");
  const [sort, setSort] = useState(searchParams.sort ?? "newest");

  const initialFieldValues: FieldValues = {};
  (fields ?? []).forEach((f) => {
    if (searchParams[f.key]) initialFieldValues[f.key] = searchParams[f.key]!;
  });
  const [fieldValues, setFieldValues] = useState<FieldValues>(initialFieldValues);

  const [carAttrs, setCarAttrs] = useState<CarAttributeValues>({
    listing_type: searchParams.listing_type,
    rental_period: searchParams.rental_period,
    vehicle_type: searchParams.vehicle_type,
    make: searchParams.make,
    model: searchParams.model,
    year: searchParams.year,
    import_spec: searchParams.import_spec,
    transmission: searchParams.transmission,
    cylinders: searchParams.cylinders,
    exterior_color: searchParams.exterior_color,
    interior_color: searchParams.interior_color,
  });

  const [regionCity, setRegionCity] = useState<RegionCityValue>({
    region: searchParams.region,
    city: searchParams.city,
  });

  const activeFilterCount =
    (min ? 1 : 0) + (max ? 1 : 0) + (regionCity.region ? 1 : 0) +
    Object.values(isCars ? carAttrs : fieldValues).filter(Boolean).length;

  const applyFilters = () => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (min) p.set("min", min);
    if (max) p.set("max", max);
    if (sort && sort !== "newest") p.set("sort", sort);
    if (regionCity.region) p.set("region", regionCity.region);
    if (regionCity.city) p.set("city", regionCity.city);

    if (isCars) {
      Object.entries(carAttrs).forEach(([key, value]) => {
        if (value) p.set(key, value);
      });
    } else {
      Object.entries(fieldValues).forEach(([key, value]) => {
        if (value) p.set(key, value);
      });
    }

    router.push(`${pathname}?${p.toString()}`);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <form
          onSubmit={(e) => { e.preventDefault(); applyFilters(); }}
          className="flex-1 flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2"
        >
          <Search className="w-4 h-4 text-muted shrink-0" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`ابحث في ${category.label}...`}
            className="w-full bg-transparent text-sm focus:outline-none"
          />
        </form>
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          aria-label={showFilters ? "إخفاء الفلاتر" : "إظهار الفلاتر"}
          className={`relative shrink-0 w-11 h-11 rounded-xl border flex items-center justify-center transition-colors ${
            showFilters ? "bg-teal border-teal text-white" : "bg-white border-line text-teal hover:border-teal"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          {activeFilterCount > 0 && !showFilters && (
            <span className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-amber text-white text-[10px] font-bold flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {showFilters && (
        <div className="flex flex-col gap-4 bg-white border border-line rounded-2xl p-4 animate-fadeIn">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="text-xs font-medium text-muted flex flex-col gap-1">
              أقل سعر
              <input
                type="number"
                value={min}
                onChange={(e) => setMin(e.target.value)}
                placeholder="0"
                className="rounded-xl border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </label>
            <label className="text-xs font-medium text-muted flex flex-col gap-1">
              أعلى سعر
              <input
                type="number"
                value={max}
                onChange={(e) => setMax(e.target.value)}
                placeholder="بدون حد"
                className="rounded-xl border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
              />
            </label>
          </div>

          {isCars ? (
            <CarAttributeFields values={carAttrs} onChange={setCarAttrs} />
          ) : (
            fields && <CategoryFieldsForm fields={fields} values={fieldValues} onChange={setFieldValues} mode="filter" />
          )}

          {!isCars && <RegionCityField value={regionCity} onChange={setRegionCity} />}

          <label className="text-xs font-medium text-muted flex flex-col gap-1 max-w-xs">
            الترتيب
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-xl border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal bg-white"
            >
              <option value="newest">الأحدث</option>
              <option value="price_asc">السعر: من الأقل للأعلى</option>
              <option value="price_desc">السعر: من الأعلى للأقل</option>
            </select>
          </label>

          <button
            type="button"
            onClick={applyFilters}
            className="rounded-xl py-2.5 font-bold bg-navy text-white hover:bg-navy-deep transition-colors focus:outline-none focus:ring-2 focus:ring-teal"
          >
            تطبيق الفلاتر
          </button>
        </div>
      )}
    </div>
  );
}
