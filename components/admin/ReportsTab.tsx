"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Trash2, CheckCircle2, XCircle } from "lucide-react";
import { NEIGHBOR_COUNTRIES } from "@/lib/countries";
import { CATEGORY_MAP } from "@/lib/constants";

type Report = {
  id: string;
  reason: string;
  details: string | null;
  status: string;
  createdAt: string;
  listing: { id: string; title: string; category: string; country: string };
};

const REASON_LABELS: Record<string, string> = {
  spam: "إعلان مزعج/متكرر",
  misleading: "معلومات مضللة",
  prohibited: "محتوى محظور",
  duplicate: "إعلان مكرر",
  other: "سبب آخر",
};

function countryFlag(code: string) {
  return NEIGHBOR_COUNTRIES.find((c) => c.code === code)?.flag ?? "";
}

function ReportRow({ report, onChanged }: { report: Report; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);

  const act = async (action: "resolve" | "dismiss" | "delete_listing") => {
    if (action === "delete_listing" && !window.confirm(`حذف الإعلان "${report.listing.title}" نهائيًا؟`)) return;
    setBusy(true);
    await fetch(`/api/admin/reports/${report.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    }).catch(() => {});
    setBusy(false);
    onChanged();
  };

  return (
    <div className="border-t border-line py-3 flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`/listing/${report.listing.id}`} target="_blank" className="font-bold text-navy hover:underline">
          {report.listing.title}
        </Link>
        <span className="text-xs text-muted">{countryFlag(report.listing.country)} {CATEGORY_MAP[report.listing.category]?.label ?? report.listing.category}</span>
        <span className="text-xs font-bold text-amber">{REASON_LABELS[report.reason] ?? report.reason}</span>
        <span
          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
            report.status === "pending" ? "bg-amber/10 text-amber" : report.status === "resolved" ? "bg-teal/10 text-teal" : "bg-line text-muted"
          }`}
        >
          {report.status === "pending" ? "قيد المراجعة" : report.status === "resolved" ? "تم الحل" : "متجاهَل"}
        </span>
      </div>
      {report.details && <p className="text-sm text-ink">{report.details}</p>}
      {report.status === "pending" && (
        <div className="flex items-center gap-2 mt-1">
          <button
            onClick={() => act("resolve")}
            disabled={busy}
            className="rounded-lg px-3 py-1.5 text-xs font-bold bg-teal text-white hover:bg-teal-deep transition-colors disabled:opacity-50 flex items-center gap-1"
          >
            <CheckCircle2 className="w-3.5 h-3.5" /> حل
          </button>
          <button
            onClick={() => act("dismiss")}
            disabled={busy}
            className="rounded-lg px-3 py-1.5 text-xs font-bold border border-line text-muted hover:bg-sand transition-colors disabled:opacity-50 flex items-center gap-1"
          >
            <XCircle className="w-3.5 h-3.5" /> تجاهل
          </button>
          <button
            onClick={() => act("delete_listing")}
            disabled={busy}
            className="rounded-lg px-3 py-1.5 text-xs font-bold border border-red-600 text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" /> حذف الإعلان
          </button>
        </div>
      )}
    </div>
  );
}

export default function ReportsTab() {
  const [reports, setReports] = useState<Report[]>([]);
  const [status, setStatus] = useState("pending");
  const [country, setCountry] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (country) params.set("country", country);
    const res = await fetch(`/api/admin/reports?${params.toString()}`);
    const data = await res.json().catch(() => ({ success: false }));
    if (data.success) setReports(data.reports);
    setLoading(false);
  }, [status, country]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <h3 className="font-bold text-navy mb-3">البلاغات</h3>
      <div className="flex flex-wrap gap-2 mb-3">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-lg border border-line px-3 py-1.5 text-sm">
          <option value="pending">قيد المراجعة</option>
          <option value="resolved">تم الحل</option>
          <option value="dismissed">متجاهَل</option>
          <option value="">الكل</option>
        </select>
        <select value={country} onChange={(e) => setCountry(e.target.value)} className="rounded-lg border border-line px-3 py-1.5 text-sm">
          <option value="">كل الدول</option>
          {NEIGHBOR_COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>{c.flag} {c.name}</option>
          ))}
        </select>
      </div>
      {loading ? (
        <p className="text-sm text-muted">جارٍ التحميل...</p>
      ) : reports.length === 0 ? (
        <p className="text-sm text-muted">لا توجد بلاغات مطابقة</p>
      ) : (
        <div>
          {reports.map((r) => (
            <ReportRow key={r.id} report={r} onChanged={load} />
          ))}
        </div>
      )}
    </div>
  );
}
