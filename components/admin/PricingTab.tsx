"use client";

import { useState, useEffect, useCallback } from "react";
import { PLANS, SHOP_PLAN } from "@/lib/constants";
import { NEIGHBOR_COUNTRIES } from "@/lib/countries";

type Cell = { planId: string; country: string; monthlyPriceOMR: number; yearlyPriceOMR: number | null; isOverride: boolean };

const PLAN_NAMES: Record<string, string> = {
  ...Object.fromEntries(PLANS.map((p) => [p.id, p.name])),
  shop: SHOP_PLAN.name,
  single_listing: "إطار — إعلان فردي",
};
const PLAN_ORDER = [...PLANS.map((p) => p.id), "shop", "single_listing"];

const key = (planId: string, country: string) => `${planId}|${country}`;

export default function PricingTab() {
  const [matrix, setMatrix] = useState<Cell[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<{ planId: string; country: string } | null>(null);
  const [m, setM] = useState("");
  const [y, setY] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/plans");
    const data = await res.json().catch(() => ({ success: false }));
    if (data.success) setMatrix(data.matrix);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const cellMap = new Map(matrix.map((c) => [key(c.planId, c.country), c]));

  const openEdit = (planId: string, country: string) => {
    const c = cellMap.get(key(planId, country));
    setEditing({ planId, country });
    setM(c ? String(c.monthlyPriceOMR) : "");
    setY(c?.yearlyPriceOMR != null ? String(c.yearlyPriceOMR) : "");
    setError("");
  };

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    setError("");
    const res = await fetch("/api/admin/plans", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        planId: editing.planId,
        country: editing.country,
        monthlyPriceOMR: Number(m),
        yearlyPriceOMR: editing.planId !== "single_listing" ? Number(y) : undefined,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok || !data.success) {
      setError(data.message ?? "فشل الحفظ");
      return;
    }
    setEditing(null);
    load();
  };

  const resetToDefault = async () => {
    if (!editing) return;
    setSaving(true);
    await fetch(`/api/admin/plans?planId=${editing.planId}&country=${editing.country}`, { method: "DELETE" }).catch(() => {});
    setSaving(false);
    setEditing(null);
    load();
  };

  if (loading) return <p className="text-sm text-muted">جارٍ التحميل...</p>;

  const editingCell = editing ? cellMap.get(key(editing.planId, editing.country)) : null;
  const editingCountry = editing ? NEIGHBOR_COUNTRIES.find((c) => c.code === editing.country) : null;

  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <h3 className="font-bold text-navy mb-1">أسعار الباقات لكل دولة</h3>
      <p className="text-xs text-muted mb-4">
        السعر الأساسي هو سعر عُمان. أي دولة بلا سعر مخصص (الخلايا الرمادية) تُحسب تلقائيًا بخصم اقتصادي عادل من سعر
        عُمان. الخلايا الملونة لها سعر مخصص مستقل. اضغط أي خلية للتعديل.
      </p>
      <div className="overflow-x-auto">
        <table className="text-sm border-collapse min-w-[900px]">
          <thead>
            <tr>
              <th className="text-right sticky right-0 bg-white pr-2 pb-2 font-bold text-ink">الباقة</th>
              {NEIGHBOR_COUNTRIES.map((c) => (
                <th key={c.code} className="pb-2 px-2 font-bold text-ink text-center whitespace-nowrap">
                  {c.flag} {c.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PLAN_ORDER.map((planId) => (
              <tr key={planId} className="border-t border-line">
                <td className="text-right sticky right-0 bg-white py-2 pr-2 font-medium text-ink whitespace-nowrap">{PLAN_NAMES[planId]}</td>
                {NEIGHBOR_COUNTRIES.map((country) => {
                  const c = cellMap.get(key(planId, country.code));
                  const isEditing = editing?.planId === planId && editing.country === country.code;
                  return (
                    <td key={country.code} className="text-center py-2 px-2">
                      <button
                        onClick={() => openEdit(planId, country.code)}
                        className={`rounded-lg px-2 py-1 text-xs font-num font-bold min-w-[54px] transition-colors ${
                          c?.isOverride ? "bg-teal/10 text-teal" : "bg-sand text-ink"
                        } ${isEditing ? "ring-2 ring-navy" : ""}`}
                      >
                        {c?.monthlyPriceOMR ?? "—"}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="mt-4 rounded-xl border border-line bg-sand p-4 flex flex-wrap items-center gap-3">
          <span className="font-bold text-navy">
            {PLAN_NAMES[editing.planId]} — {editingCountry?.flag} {editingCountry?.name}
          </span>
          <div className="flex items-center gap-2">
            <label className="text-xs text-muted">شهري (ر.ع.)</label>
            <input type="number" value={m} onChange={(e) => setM(e.target.value)} className="w-24 rounded-lg border border-line px-2 py-1.5 text-sm font-num" />
          </div>
          {editing.planId !== "single_listing" && (
            <div className="flex items-center gap-2">
              <label className="text-xs text-muted">سنوي (ر.ع.)</label>
              <input type="number" value={y} onChange={(e) => setY(e.target.value)} className="w-24 rounded-lg border border-line px-2 py-1.5 text-sm font-num" />
            </div>
          )}
          <button
            onClick={save}
            disabled={saving}
            className="rounded-lg px-4 py-1.5 text-sm font-bold bg-navy text-white hover:bg-navy-deep transition-colors disabled:opacity-50"
          >
            {saving ? "جارٍ الحفظ..." : "حفظ"}
          </button>
          {editingCell?.isOverride && (
            <button
              onClick={resetToDefault}
              disabled={saving}
              className="rounded-lg px-4 py-1.5 text-sm font-bold border border-line text-muted hover:bg-white transition-colors disabled:opacity-50"
            >
              إعادة للافتراضي
            </button>
          )}
          <button onClick={() => setEditing(null)} className="rounded-lg px-4 py-1.5 text-sm font-bold text-muted hover:bg-white transition-colors">
            إلغاء
          </button>
          {error && <span className="text-xs text-red-600">{error}</span>}
        </div>
      )}
    </div>
  );
}
