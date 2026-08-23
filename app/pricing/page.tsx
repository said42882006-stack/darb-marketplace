"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Check, Sparkles, Frame } from "lucide-react";
import { PLANS, Plan, SINGLE_LISTING_PRICE_OMR, SINGLE_LISTING_LIFETIME_DAYS } from "@/lib/constants";
import { parsePhoneNumber } from "@/lib/countries";
import { formatLocalDisplay } from "@/lib/countryPricing";
import PaymentModal from "@/components/PaymentModal";

type Interval = "monthly" | "yearly";

export default function PricingPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [interval, setInterval] = useState<Interval>("monthly");
  const [payingPlan, setPayingPlan] = useState<Plan | null>(null);
  const [payingFrame, setPayingFrame] = useState(false);
  // Static PLANS is only the fallback shown for an instant before this
  // resolves — live, admin-editable prices (global or per-country) come
  // from /api/plans so a price change on /admin shows up here without a
  // redeploy. Values returned are already resolved for `countryCode` — no
  // further multiplier math needed on this side, only currency conversion.
  const [plans, setPlans] = useState<Plan[]>(PLANS);
  const [singleListingPrice, setSingleListingPrice] = useState(SINGLE_LISTING_PRICE_OMR);

  const phone = (session?.user as any)?.phone as string | undefined;
  const countryCode = phone ? parsePhoneNumber(phone).country.code : "OM";
  const isOman = countryCode === "OM";

  useEffect(() => {
    fetch(`/api/plans?country=${countryCode}`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.success) {
          setPlans(data.plans);
          setSingleListingPrice(data.singleListingPriceOMR);
        }
      })
      .catch(() => {});
  }, [countryCode]);

  const requireLogin = () => {
    if (!session?.user) {
      router.push("/login?next=/pricing");
      return false;
    }
    return true;
  };

  const startCheckout = (plan: Plan) => {
    if (!requireLogin()) return;
    setPayingPlan(plan);
  };

  const startFrameCheckout = () => {
    if (!requireLogin()) return;
    setPayingFrame(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-display font-bold text-navy mb-2">باقات نشر الإعلانات</h1>
      <p className="text-sm text-muted mb-8">
        إعلان واحد بسرعة، أو اشتراك ينشر لك بلا حدود — اختر ما يناسبك.
      </p>

      {/* الإطار — single listing purchase */}
      <div className="rounded-2xl border border-line bg-white p-5 flex flex-col sm:flex-row sm:items-center gap-4 mb-10">
        <div className="w-12 h-12 rounded-xl bg-sand flex items-center justify-center shrink-0">
          <Frame className="w-6 h-6 text-teal" />
        </div>
        <div className="flex-1">
          <h2 className="font-bold text-navy">إطار — إعلان فردي</h2>
          <p className="text-sm text-muted mt-0.5">
            نشرة واحدة سريعة بدون اشتراك، تبقى منشورة أسبوعًا كاملًا من تاريخ نشرها.
          </p>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          {(() => {
            const local = formatLocalDisplay(singleListingPrice, countryCode);
            return (
              <span className="text-2xl font-bold text-teal font-num">
                {local.displayAmount}<span className="text-sm text-muted"> {local.currencySymbol}</span>
                {!isOman && <span className="text-xs text-muted block">({singleListingPrice} ر.ع.)</span>}
              </span>
            );
          })()}
          <button
            onClick={startFrameCheckout}
            className="rounded-xl px-5 py-2.5 font-bold bg-navy text-white hover:bg-navy-deep transition-colors"
          >
            اشترِ إطارًا
          </button>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 border-t border-line" />
        <span className="text-sm text-muted">أو اشترك بباقة نشر مستمر</span>
        <div className="flex-1 border-t border-line" />
      </div>

      <div className="inline-flex rounded-full border border-line bg-white p-1 mb-8">
        <button
          onClick={() => setInterval("monthly")}
          className={`px-4 py-1.5 rounded-full text-sm font-bold transition-colors ${
            interval === "monthly" ? "bg-teal text-white" : "text-ink"
          }`}
        >
          شهري
        </button>
        <button
          onClick={() => setInterval("yearly")}
          className={`px-4 py-1.5 rounded-full text-sm font-bold transition-colors ${
            interval === "yearly" ? "bg-teal text-white" : "text-ink"
          }`}
        >
          سنوي <span className="text-xs opacity-80">(وفّر ~17%)</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {plans.map((p) => {
          const basePrice = interval === "yearly" ? p.yearlyPriceOMR : p.monthlyPriceOMR;
          const local = formatLocalDisplay(basePrice, countryCode);
          return (
            <div
              key={p.id}
              className={`rounded-2xl border p-6 flex flex-col gap-4 bg-white ${
                p.popular ? "border-teal ring-2 ring-teal" : "border-line"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-lg text-navy flex items-center gap-1.5">
                  {p.name}
                  {p.popular && <Sparkles className="w-4 h-4 text-amber" />}
                </span>
                {p.popular && <span className="text-xs font-bold text-white bg-teal px-2 py-1 rounded-full">الأكثر طلباً</span>}
              </div>
              <div>
                <span className="text-3xl font-bold text-teal font-num">{local.displayAmount}</span>
                <span className="text-sm text-muted"> {local.currencySymbol} / {interval === "yearly" ? "سنة" : "شهر"}</span>
                {!isOman && <span className="text-xs text-muted block">({basePrice} ر.ع.)</span>}
              </div>
              <ul className="flex flex-col gap-2 text-sm text-ink">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-teal shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => startCheckout(p)}
                className="mt-auto text-center rounded-xl py-3 font-bold bg-navy text-white hover:bg-navy-deep transition-colors"
              >
                ابدأ الآن
              </button>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-muted text-center mt-8">
        كل حساب جديد يحصل على ٣ إعلانات مجانية عند التسجيل، بمعزل تام عن الباقات أعلاه.
      </p>

      {payingPlan && (
        <PaymentModal
          title={`الاشتراك في الباقة ${payingPlan.name}`}
          kind="subscription"
          payload={{ planId: payingPlan.id, interval }}
          onClose={() => setPayingPlan(null)}
          onSuccess={() => {
            setPayingPlan(null);
            router.push("/post");
            router.refresh();
          }}
        />
      )}

      {payingFrame && (
        <PaymentModal
          title="شراء إطار — إعلان فردي"
          kind="single_listing"
          payload={{}}
          onClose={() => setPayingFrame(false)}
          onSuccess={() => {
            setPayingFrame(false);
            router.push("/post");
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
