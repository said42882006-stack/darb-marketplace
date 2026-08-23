"use client";

import { useState, useEffect, useCallback } from "react";
import { Users, CreditCard, ListChecks, Store, TrendingUp, Check, LayoutGrid, Tags, Flag } from "lucide-react";
import { Plan, SHOP_PLAN } from "@/lib/constants";
import { NEIGHBOR_COUNTRIES } from "@/lib/countries";
import CategoriesTab from "./admin/CategoriesTab";
import UsersTab from "./admin/UsersTab";
import ReportsTab from "./admin/ReportsTab";

const TABS = [
  { id: "overview", label: "نظرة عامة", icon: LayoutGrid },
  { id: "pricing", label: "الأسعار", icon: CreditCard },
  { id: "categories", label: "الأقسام", icon: Tags },
  { id: "users", label: "المستخدمون", icon: Users },
  { id: "reports", label: "البلاغات", icon: Flag },
] as const;
type TabId = (typeof TABS)[number]["id"];

type Stats = {
  totalUsers: number;
  listings: { total: number; active: number };
  shops: { total: number; active: number; byCountry: Record<string, number> };
  subscribers: { total: number; byPlan: Record<string, number>; byCountry: Record<string, number> };
  revenue: { monthlyEstimateOMR: number; listingsMonthlyEstimateOMR: number; shopsMonthlyEstimateOMR: number };
};

type PlansResponse = { plans: Plan[]; shopPlan: typeof SHOP_PLAN; singleListingPriceOMR: number };

function countryName(code: string) {
  return NEIGHBOR_COUNTRIES.find((c) => c.code === code)?.name ?? code;
}
function countryFlag(code: string) {
  return NEIGHBOR_COUNTRIES.find((c) => c.code === code)?.flag ?? "";
}

function StatCard({ icon: Icon, label, value, sub }: { icon: any; label: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5 flex items-center gap-4">
      <div className="w-11 h-11 rounded-xl bg-sand flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5 text-teal" />
      </div>
      <div>
        <div className="text-2xl font-bold text-navy font-num">{value}</div>
        <div className="text-xs text-muted">{label}</div>
        {sub && <div className="text-xs text-muted mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}

function BreakdownList({ title, rows }: { title: string; rows: { label: string; value: number; flag?: string }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <h3 className="font-bold text-navy mb-3">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">لا توجد بيانات بعد</p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center gap-3">
              <span className="text-sm text-ink w-28 shrink-0 truncate">{r.flag ? `${r.flag} ` : ""}{r.label}</span>
              <div className="flex-1 h-2 rounded-full bg-sand overflow-hidden">
                <div className="h-full bg-teal rounded-full" style={{ width: `${(r.value / max) * 100}%` }} />
              </div>
              <span className="text-sm font-bold text-navy font-num w-8 text-left">{r.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// One editable price row: a plan id plus its monthly (and, except for the
// one-off single-listing "إطار", yearly) price, saved independently via
// PATCH /api/admin/plans the moment "حفظ" is pressed.
function PriceRow({
  id,
  name,
  monthly,
  yearly,
  onSaved,
}: {
  id: string;
  name: string;
  monthly: number;
  yearly: number | null;
  onSaved: () => void;
}) {
  const [m, setM] = useState(String(monthly));
  const [y, setY] = useState(yearly !== null ? String(yearly) : "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setM(String(monthly));
    setY(yearly !== null ? String(yearly) : "");
  }, [monthly, yearly]);

  const save = async () => {
    setSaving(true);
    setError("");
    setSaved(false);
    const res = await fetch("/api/admin/plans", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, monthlyPriceOMR: Number(m), yearlyPriceOMR: yearly !== null ? Number(y) : undefined }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok || !data.success) {
      setError(data.message ?? "فشل الحفظ");
      return;
    }
    setSaved(true);
    onSaved();
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 py-3 border-b border-line last:border-0">
      <span className="font-bold text-navy w-40 shrink-0">{name}</span>
      <div className="flex items-center gap-2">
        <label className="text-xs text-muted">شهري (ر.ع.)</label>
        <input
          type="number"
          value={m}
          onChange={(e) => setM(e.target.value)}
          className="w-24 rounded-lg border border-line px-2 py-1.5 text-sm font-num"
        />
      </div>
      {yearly !== null && (
        <div className="flex items-center gap-2">
          <label className="text-xs text-muted">سنوي (ر.ع.)</label>
          <input
            type="number"
            value={y}
            onChange={(e) => setY(e.target.value)}
            className="w-24 rounded-lg border border-line px-2 py-1.5 text-sm font-num"
          />
        </div>
      )}
      <button
        onClick={save}
        disabled={saving}
        className="rounded-lg px-4 py-1.5 text-sm font-bold bg-navy text-white hover:bg-navy-deep transition-colors disabled:opacity-50"
      >
        {saving ? "جارٍ الحفظ..." : "حفظ"}
      </button>
      {saved && (
        <span className="text-xs font-bold text-teal flex items-center gap-1">
          <Check className="w-3.5 h-3.5" /> تم الحفظ
        </span>
      )}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}

export default function AdminDashboard() {
  const [tab, setTab] = useState<TabId>("overview");
  const [stats, setStats] = useState<Stats | null>(null);
  const [plansData, setPlansData] = useState<PlansResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    const [statsRes, plansRes] = await Promise.all([fetch("/api/admin/stats"), fetch("/api/plans")]);
    const statsData = await statsRes.json().catch(() => ({ success: false }));
    const plansJson = await plansRes.json().catch(() => ({ success: false }));
    if (statsData.success) setStats(statsData);
    else setError(true);
    if (plansJson.success) setPlansData(plansJson);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return <div className="max-w-5xl mx-auto px-4 py-10 text-muted">جارٍ التحميل...</div>;
  }
  if (error || !stats) {
    return <div className="max-w-5xl mx-auto px-4 py-10 text-red-600">تعذّر تحميل الإحصائيات</div>;
  }

  const planName = (id: string) => plansData?.plans.find((p) => p.id === id)?.name ?? id;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-navy mb-1">لوحة تحكم المالك</h1>
        <p className="text-sm text-muted">إحصائيات شاملة وتحكم كامل بالتطبيق — لا يظهر هذا القسم لأي حساب آخر.</p>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-line pb-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-colors ${
              tab === t.id ? "bg-navy text-white" : "text-muted hover:bg-sand"
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard icon={Users} label="إجمالي المستخدمين" value={stats.totalUsers} />
            <StatCard icon={CreditCard} label="مشتركون نشطون" value={stats.subscribers.total} />
            <StatCard icon={ListChecks} label="الإعلانات" value={stats.listings.active} sub={`${stats.listings.total} إجمالي`} />
            <StatCard icon={Store} label="المحلات النشطة" value={stats.shops.active} sub={`${stats.shops.total} إجمالي`} />
          </div>

          <div className="rounded-2xl border border-teal bg-white p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-sand flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5 text-teal" />
            </div>
            <div>
              <div className="text-2xl font-bold text-teal font-num">{stats.revenue.monthlyEstimateOMR} ر.ع. / شهر</div>
              <div className="text-xs text-muted">
                إيراد شهري تقديري — من الاشتراكات النشطة حاليًا بأسعارها الحالية (وليس سجلًا فعليًا للمدفوعات السابقة)
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <BreakdownList
              title="المشتركون حسب الباقة"
              rows={Object.entries(stats.subscribers.byPlan).map(([id, value]) => ({ label: planName(id), value }))}
            />
            <BreakdownList
              title="المشتركون حسب الدولة"
              rows={Object.entries(stats.subscribers.byCountry)
                .sort((a, b) => b[1] - a[1])
                .map(([code, value]) => ({ label: countryName(code), flag: countryFlag(code), value }))}
            />
          </div>

          <BreakdownList
            title="المحلات حسب الدولة"
            rows={Object.entries(stats.shops.byCountry)
              .sort((a, b) => b[1] - a[1])
              .map(([code, value]) => ({ label: countryName(code), flag: countryFlag(code), value }))}
          />
        </div>
      )}

      {tab === "pricing" && plansData && (
        <div className="rounded-2xl border border-line bg-white p-5">
          <h3 className="font-bold text-navy mb-1">أسعار الباقات</h3>
          <p className="text-xs text-muted mb-3">أي تعديل هنا ينعكس فورًا (خلال ٣٠ ثانية) على الموقع والتطبيق معًا، بما في ذلك المبلغ الفعلي الذي يُخصم عند الدفع.</p>
          <div>
            {plansData.plans.map((p) => (
              <PriceRow key={p.id} id={p.id} name={p.name} monthly={p.monthlyPriceOMR} yearly={p.yearlyPriceOMR} onSaved={load} />
            ))}
            <PriceRow
              id={plansData.shopPlan.id}
              name={plansData.shopPlan.name}
              monthly={plansData.shopPlan.monthlyPriceOMR}
              yearly={plansData.shopPlan.yearlyPriceOMR}
              onSaved={load}
            />
            <PriceRow id="single_listing" name="إطار — إعلان فردي" monthly={plansData.singleListingPriceOMR} yearly={null} onSaved={load} />
          </div>
        </div>
      )}

      {tab === "categories" && <CategoriesTab />}
      {tab === "users" && <UsersTab />}
      {tab === "reports" && <ReportsTab />}
    </div>
  );
}
