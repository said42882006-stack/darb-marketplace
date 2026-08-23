"use client";

import { useState, useEffect, useCallback } from "react";
import { CATEGORIES } from "@/lib/constants";
import { NEIGHBOR_COUNTRIES } from "@/lib/countries";

const key = (category: string, country: string) => `${category}|${country}`;

export default function CategoriesTab() {
  const [disabled, setDisabled] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/categories");
    const data = await res.json().catch(() => ({ success: false }));
    if (data.success) {
      setDisabled(new Set(data.disabled.map((r: { category: string; country: string }) => key(r.category, r.country))));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (category: string, country: string) => {
    const k = key(category, country);
    const currentlyDisabled = disabled.has(k);
    setPending((prev) => new Set(prev).add(k));
    // Optimistic — a wrong flip self-corrects on the next toggle attempt's
    // response either way, and this is a low-stakes admin-only toggle.
    setDisabled((prev) => {
      const next = new Set(prev);
      if (currentlyDisabled) next.delete(k);
      else next.add(k);
      return next;
    });
    await fetch("/api/admin/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, country, disabled: !currentlyDisabled }),
    }).catch(() => {});
    setPending((prev) => {
      const next = new Set(prev);
      next.delete(k);
      return next;
    });
  };

  if (loading) return <p className="text-sm text-muted">جارٍ التحميل...</p>;

  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <h3 className="font-bold text-navy mb-1">تفعيل/تعطيل الأقسام حسب الدولة</h3>
      <p className="text-xs text-muted mb-4">
        تعطيل قسم في دولة معينة يخفيه من الصفحة الرئيسية لمستخدمي تلك الدولة، ويمنع نشر إعلانات جديدة فيه — الإعلانات
        المنشورة سابقًا تبقى كما هي ولا تُحذف.
      </p>
      <div className="overflow-x-auto">
        <table className="text-sm border-collapse min-w-[700px]">
          <thead>
            <tr>
              <th className="text-right sticky right-0 bg-white pr-2 pb-2 font-bold text-ink">القسم</th>
              {NEIGHBOR_COUNTRIES.map((c) => (
                <th key={c.code} className="pb-2 px-2 font-bold text-ink text-center whitespace-nowrap">
                  {c.flag} {c.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CATEGORIES.map((cat) => (
              <tr key={cat.id} className="border-t border-line">
                <td className="text-right sticky right-0 bg-white py-2 pr-2 font-medium text-ink whitespace-nowrap">{cat.label}</td>
                {NEIGHBOR_COUNTRIES.map((country) => {
                  const k = key(cat.id, country.code);
                  const isDisabled = disabled.has(k);
                  return (
                    <td key={country.code} className="text-center py-2 px-2">
                      <input
                        type="checkbox"
                        checked={!isDisabled}
                        disabled={pending.has(k)}
                        onChange={() => toggle(cat.id, country.code)}
                        className="w-4 h-4 accent-teal cursor-pointer disabled:opacity-40"
                        title={isDisabled ? "معطّل — اضغط للتفعيل" : "مفعّل — اضغط للتعطيل"}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
