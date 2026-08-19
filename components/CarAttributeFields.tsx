"use client";

import { useState, useEffect } from "react";
import {
  CAR_MAKES, CAR_MODELS, CAR_LISTING_TYPES, CAR_VEHICLE_TYPES,
  CAR_IMPORT_SPECS, CAR_TRANSMISSIONS, CAR_CYLINDERS, CAR_COLORS, CAR_YEARS,
  badgeColorFor, badgeLetterFor,
} from "@/lib/carData";
import { logoUrlFor } from "@/lib/carLogos";

export interface CarAttributeValues {
  listing_type?: string;
  rental_period?: string;
  vehicle_type?: string;
  make?: string;
  model?: string;
  year?: string;
  import_spec?: string;
  transmission?: string;
  cylinders?: string;
  exterior_color?: string;
  interior_color?: string;
}

const RENTAL_PERIOD_OPTIONS = [
  { value: "daily", label: "يومي" },
  { value: "monthly", label: "شهري" },
  { value: "yearly", label: "سنوي" },
];

const inputCls = "mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal bg-white";
const labelCls = "text-sm font-medium text-ink";

export default function CarAttributeFields({
  values,
  onChange,
}: {
  values: CarAttributeValues;
  onChange: (v: CarAttributeValues) => void;
}) {
  const [logoFailed, setLogoFailed] = useState(false);
  useEffect(() => { setLogoFailed(false); }, [values.make]);

  const set = (key: keyof CarAttributeValues, value: string) => {
    onChange({ ...values, [key]: value || undefined });
  };

  const modelOptions = values.make ? CAR_MODELS[values.make] ?? [] : [];
  const logoUrl = values.make ? logoUrlFor(values.make) : undefined;

  return (
    <div className="flex flex-col gap-3">
      <label className={labelCls}>
        نوع الإعلان
        <select value={values.listing_type ?? ""} onChange={(e) => set("listing_type", e.target.value)} className={inputCls}>
          <option value="">— اختر —</option>
          {CAR_LISTING_TYPES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>

      {values.listing_type === "rent" && (
        <label className={labelCls}>
          مدة الإيجار
          <select value={values.rental_period ?? ""} onChange={(e) => set("rental_period", e.target.value)} className={inputCls}>
            <option value="">— اختر —</option>
            {RENTAL_PERIOD_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
      )}

      <label className={labelCls}>
        نوع المركبة
        <select value={values.vehicle_type ?? ""} onChange={(e) => set("vehicle_type", e.target.value)} className={inputCls}>
          <option value="">— اختر —</option>
          {CAR_VEHICLE_TYPES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>

      <div>
        <label className={labelCls}>
          الماركة
          <div className="mt-1 flex items-center gap-2">
            {values.make && (
              logoUrl && !logoFailed ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt=""
                  onError={() => setLogoFailed(true)}
                  className="w-9 h-9 rounded-full object-contain bg-white border border-line shrink-0 p-1"
                />
              ) : (
                <span
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0"
                  style={{ backgroundColor: badgeColorFor(values.make) }}
                >
                  {badgeLetterFor(values.make)}
                </span>
              )
            )}
            <select
              value={values.make ?? ""}
              onChange={(e) => onChange({ ...values, make: e.target.value || undefined, model: undefined })}
              className={inputCls + " mt-0 flex-1"}
            >
              <option value="">— اختر —</option>
              {CAR_MAKES.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </label>
      </div>

      <label className={labelCls}>
        الموديل
        <select
          value={values.model ?? ""}
          onChange={(e) => set("model", e.target.value)}
          disabled={!values.make}
          className={inputCls + " disabled:opacity-50"}
        >
          <option value="">— اختر —</option>
          {modelOptions.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </label>

      <label className={labelCls}>
        سنة الصنع
        <select value={values.year ?? ""} onChange={(e) => set("year", e.target.value)} className={inputCls}>
          <option value="">— اختر —</option>
          {CAR_YEARS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>

      <label className={labelCls}>
        الفئة
        <select value={values.import_spec ?? ""} onChange={(e) => set("import_spec", e.target.value)} className={inputCls}>
          <option value="">— اختر —</option>
          {CAR_IMPORT_SPECS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>

      <label className={labelCls}>
        ناقل الحركة
        <select value={values.transmission ?? ""} onChange={(e) => set("transmission", e.target.value)} className={inputCls}>
          <option value="">— اختر —</option>
          {CAR_TRANSMISSIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>

      <label className={labelCls}>
        عدد الاسطوانات
        <select value={values.cylinders ?? ""} onChange={(e) => set("cylinders", e.target.value)} className={inputCls}>
          <option value="">— اختر —</option>
          {CAR_CYLINDERS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>

      <label className={labelCls}>
        اللون الخارجي
        <select value={values.exterior_color ?? ""} onChange={(e) => set("exterior_color", e.target.value)} className={inputCls}>
          <option value="">— اختر —</option>
          {CAR_COLORS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>

      <label className={labelCls}>
        اللون الداخلي
        <select value={values.interior_color ?? ""} onChange={(e) => set("interior_color", e.target.value)} className={inputCls}>
          <option value="">— اختر —</option>
          {CAR_COLORS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </label>
    </div>
  );
}
