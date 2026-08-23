"use client";

import { useState, useEffect, useCallback } from "react";
import { Ban, ShieldCheck } from "lucide-react";
import { NEIGHBOR_COUNTRIES } from "@/lib/countries";

type AdminUser = {
  id: string;
  name: string;
  phone: string;
  country: string;
  isAdmin: boolean;
  isBanned: boolean;
  banReason: string | null;
  createdAt: string;
};

function countryLabel(code: string) {
  const c = NEIGHBOR_COUNTRIES.find((n) => n.code === code);
  return c ? `${c.flag} ${c.name}` : code;
}

// One user row — owns its own ban-reason draft so opening the reason box on
// one row never touches the others.
function UserRow({ user, onChanged }: { user: AdminUser; onChanged: () => void }) {
  const [showBanForm, setShowBanForm] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const setBan = async (isBanned: boolean, banReason?: string) => {
    setBusy(true);
    setError("");
    const res = await fetch(`/api/admin/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isBanned, banReason }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok || !data.success) {
      setError(data.message ?? "فشل الإجراء");
      return;
    }
    setShowBanForm(false);
    onChanged();
  };

  return (
    <div className="border-t border-line py-3 flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-bold text-navy">{user.name}</span>
        <span className="text-xs text-muted font-num">{user.phone}</span>
        <span className="text-xs text-muted">{countryLabel(user.country)}</span>
        {user.isAdmin && <span className="text-xs font-bold text-amber">مالك</span>}
        {user.isBanned && (
          <span className="text-xs font-bold text-red-600 flex items-center gap-1">
            <Ban className="w-3 h-3" /> محظور{user.banReason ? `: ${user.banReason}` : ""}
          </span>
        )}
        <div className="flex-1" />
        {!user.isAdmin && (
          user.isBanned ? (
            <button
              onClick={() => setBan(false)}
              disabled={busy}
              className="rounded-lg px-3 py-1.5 text-xs font-bold bg-teal text-white hover:bg-teal-deep transition-colors disabled:opacity-50 flex items-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> إلغاء الحظر
            </button>
          ) : (
            <button
              onClick={() => setShowBanForm((v) => !v)}
              disabled={busy}
              className="rounded-lg px-3 py-1.5 text-xs font-bold border border-red-600 text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 flex items-center gap-1"
            >
              <Ban className="w-3.5 h-3.5" /> حظر
            </button>
          )
        )}
      </div>
      {showBanForm && (
        <div className="flex items-center gap-2">
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="سبب الحظر (اختياري)"
            className="flex-1 rounded-lg border border-line px-3 py-1.5 text-sm"
          />
          <button
            onClick={() => setBan(true, reason)}
            disabled={busy}
            className="rounded-lg px-3 py-1.5 text-xs font-bold bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            تأكيد الحظر
          </button>
        </div>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export default function UsersTab() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [q, setQ] = useState("");
  const [country, setCountry] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (country) params.set("country", country);
    const res = await fetch(`/api/admin/users?${params.toString()}`);
    const data = await res.json().catch(() => ({ success: false }));
    if (data.success) setUsers(data.users);
    setLoading(false);
  }, [q, country]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <h3 className="font-bold text-navy mb-3">المستخدمون</h3>
      <div className="flex flex-wrap gap-2 mb-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load()}
          placeholder="ابحث بالاسم أو رقم الجوال"
          className="flex-1 min-w-[180px] rounded-lg border border-line px-3 py-1.5 text-sm"
        />
        <select value={country} onChange={(e) => setCountry(e.target.value)} className="rounded-lg border border-line px-3 py-1.5 text-sm">
          <option value="">كل الدول</option>
          {NEIGHBOR_COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>{c.flag} {c.name}</option>
          ))}
        </select>
        <button onClick={load} className="rounded-lg px-4 py-1.5 text-sm font-bold bg-navy text-white hover:bg-navy-deep transition-colors">
          بحث
        </button>
      </div>
      {loading ? (
        <p className="text-sm text-muted">جارٍ التحميل...</p>
      ) : users.length === 0 ? (
        <p className="text-sm text-muted">لا يوجد مستخدمون مطابقون</p>
      ) : (
        <div>
          {users.map((u) => (
            <UserRow key={u.id} user={u} onChanged={load} />
          ))}
        </div>
      )}
    </div>
  );
}
