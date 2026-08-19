"use client";

import { AttrField } from "@/lib/categoryFields";

export type FieldValues = Record<string, string>;

const inputCls = "mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal";
const labelCls = "text-sm font-medium text-ink";

export default function CategoryFieldsForm({
  fields,
  values,
  onChange,
  mode,
}: {
  fields: AttrField[];
  values: FieldValues;
  onChange: (v: FieldValues) => void;
  mode: "post" | "filter";
}) {
  const visibleFields = fields.filter((f) => !f.showIf || values[f.showIf.key] === f.showIf.value);

  const set = (key: string, value: string | undefined) => {
    const next = { ...values };
    if (value) next[key] = value;
    else delete next[key];
    onChange(next);
  };

  const toggleMulti = (key: string, optionValue: string) => {
    const current = values[key] ? values[key].split(",") : [];
    const next = current.includes(optionValue) ? current.filter((v) => v !== optionValue) : [...current, optionValue];
    set(key, next.length > 0 ? next.join(",") : undefined);
  };

  if (visibleFields.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      {visibleFields.map((field) => {
        if (field.type === "stepper") {
          const current = parseInt(values[field.key] ?? "", 10);
          const value = Number.isNaN(current) ? undefined : current;
          const min = field.min ?? 0;
          const max = field.max ?? 20;
          return (
            <div key={field.key}>
              <span className={labelCls}>{field.label}</span>
              <div className="mt-1 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => set(field.key, String(Math.max(min, (value ?? min) - 1)))}
                  disabled={value === undefined}
                  className="w-9 h-9 rounded-full border border-line bg-white flex items-center justify-center text-teal disabled:opacity-30"
                >
                  −
                </button>
                <span className="min-w-[24px] text-center font-bold text-navy">{value ?? "—"}</span>
                <button
                  type="button"
                  onClick={() => set(field.key, String(Math.min(max, (value ?? min - 1) + 1)))}
                  className="w-9 h-9 rounded-full border border-line bg-white flex items-center justify-center text-teal"
                >
                  +
                </button>
                {mode === "filter" && value !== undefined && (
                  <button type="button" onClick={() => set(field.key, undefined)} className="text-xs text-muted underline">
                    أي عدد
                  </button>
                )}
              </div>
            </div>
          );
        }

        if (field.type === "multi_select") {
          const selected = values[field.key] ? values[field.key].split(",") : [];
          return (
            <div key={field.key}>
              <span className={labelCls}>{field.label}</span>
              <div className="mt-1 flex flex-wrap gap-2">
                {field.options?.map((o) => {
                  const isSelected = selected.includes(o.value);
                  return (
                    <button
                      type="button"
                      key={o.value}
                      onClick={() => toggleMulti(field.key, o.value)}
                      className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
                        isSelected ? "bg-teal border-teal text-white font-bold" : "border-line bg-white text-ink"
                      }`}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        }

        if (field.type === "select") {
          return (
            <label key={field.key} className={labelCls}>
              {field.label}
              <select
                value={values[field.key] ?? ""}
                onChange={(e) => set(field.key, e.target.value || undefined)}
                className={inputCls + " bg-white"}
              >
                <option value="">{mode === "filter" ? "الكل" : "— اختر —"}</option>
                {field.options?.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
          );
        }

        if (field.type === "time") {
          return (
            <label key={field.key} className={labelCls}>
              {field.label}
              <input
                type="time"
                value={values[field.key] ?? ""}
                onChange={(e) => set(field.key, e.target.value || undefined)}
                className={inputCls}
              />
            </label>
          );
        }

        // number_range
        if (mode === "post") {
          return (
            <label key={field.key} className={labelCls}>
              {field.label}{field.unit ? ` (${field.unit})` : ""}
              <input
                type="number"
                value={values[field.key] ?? ""}
                onChange={(e) => set(field.key, e.target.value || undefined)}
                className={inputCls}
              />
            </label>
          );
        }
        return (
          <div key={field.key}>
            <span className={labelCls}>{field.label}{field.unit ? ` (${field.unit})` : ""}</span>
            <div className="mt-1 flex gap-2">
              <input
                type="number"
                placeholder="من"
                value={values[`${field.key}_min`] ?? ""}
                onChange={(e) => set(`${field.key}_min`, e.target.value || undefined)}
                className={inputCls + " flex-1 mt-0"}
              />
              <input
                type="number"
                placeholder="إلى"
                value={values[`${field.key}_max`] ?? ""}
                onChange={(e) => set(`${field.key}_max`, e.target.value || undefined)}
                className={inputCls + " flex-1 mt-0"}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
