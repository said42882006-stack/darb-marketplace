"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Gift, CheckCircle2 } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";
import { CATEGORY_FIELDS } from "@/lib/categoryFields";
import { parsePhoneNumber } from "@/lib/countries";
import { currencySymbolFor } from "@/lib/countryPricing";
import ImageUploader from "./ImageUploader";
import LocationPicker, { LocationValue } from "./LocationPicker";
import CarAttributeFields, { CarAttributeValues } from "./CarAttributeFields";
import CategoryFieldsForm, { FieldValues } from "./CategoryFieldsForm";
import RegionCityField, { RegionCityValue } from "./RegionCityField";
import TagListField from "./TagListField";

type Step = "details" | "publishing";
const EMPTY_LOCATION: LocationValue = { address: "", lat: null, lng: null };

export default function PostAdFlow({
  ownerPhone,
  freeRemaining,
  subscriptionPlanName,
  subscriptionExpiresAt,
}: {
  ownerPhone: string;
  freeRemaining: number;
  subscriptionPlanName?: string | null;
  subscriptionExpiresAt?: string | null;
}) {
  const router = useRouter();
  const currencySymbol = currencySymbolFor(ownerPhone ? parsePhoneNumber(ownerPhone).country.code : "OM");

  const [step, setStep] = useState<Step>("details");
  const [remainingFree, setRemainingFree] = useState(freeRemaining);
  const [error, setError] = useState("");

  const [images, setImages] = useState<string[]>([]);
  const [location, setLocation] = useState<LocationValue>(EMPTY_LOCATION);
  const [fromLocation, setFromLocation] = useState<LocationValue>(EMPTY_LOCATION);
  const [viaLocation, setViaLocation] = useState<LocationValue>(EMPTY_LOCATION);
  const [toLocation, setToLocation] = useState<LocationValue>(EMPTY_LOCATION);
  const [fieldValues, setFieldValues] = useState<FieldValues>({});
  const [carAttrs, setCarAttrs] = useState<CarAttributeValues>({});
  const [regionCity, setRegionCity] = useState<RegionCityValue>({});
  const [fromRegionCity, setFromRegionCity] = useState<RegionCityValue>({});
  const [toRegionCity, setToRegionCity] = useState<RegionCityValue>({});
  const [additionalCities, setAdditionalCities] = useState<string[]>([]);
  const [mileage, setMileage] = useState("");

  const [form, setForm] = useState({
    category: "real_estate",
    title: "",
    description: "",
    price: "",
    ownerName: "",
  });

  const catDef = CATEGORIES.find((c) => c.id === form.category)!;
  const fields = CATEGORY_FIELDS[form.category as keyof typeof CATEGORY_FIELDS];
  const isCars = form.category === "cars";
  const isMandoob = form.category === "mandoob";
  const mandoobInCity = isMandoob && fieldValues.service_scope === "in_city";
  const titleLabel =
    form.category === "hotels" ? "اسم الفندق" :
    form.category === "chalets" ? "اسم الشاليه" :
    form.category === "resorts" ? "اسم المنتجع" :
    "عنوان الإعلان";

  const canPublish =
    form.title &&
    form.description &&
    form.price &&
    (catDef.isRoute && !mandoobInCity ? fromLocation.address && toLocation.address : true);

  const hasActiveSubscription = !!subscriptionPlanName;
  const hasQuota = hasActiveSubscription || remainingFree > 0;

  const resetCategoryState = (nextCategory: string) => {
    setForm({ ...form, category: nextCategory });
    setFieldValues({});
    setCarAttrs({});
    setRegionCity({});
    setFromRegionCity({});
    setToRegionCity({});
    setAdditionalCities([]);
    setMileage("");
    setLocation(EMPTY_LOCATION);
    setFromLocation(EMPTY_LOCATION);
    setViaLocation(EMPTY_LOCATION);
    setToLocation(EMPTY_LOCATION);
  };

  const publish = async () => {
    setStep("publishing");
    setError("");

    const attributes = isCars
      ? { ...carAttrs, ...(mileage ? { mileage: Number(mileage) } : {}) }
      : (fields ?? []).reduce((acc: Record<string, string | number | string[]>, f) => {
          const v = fieldValues[f.key];
          if (!v) return acc;
          if (f.showIf && fieldValues[f.showIf.key] !== f.showIf.value) return acc;
          if (f.type === "number_range") acc[f.key] = Number(v);
          else if (f.type === "multi_select") acc[f.key] = v.split(",");
          else acc[f.key] = v;
          return acc;
        }, {
          ...(!catDef.isRoute && regionCity.region ? { region: regionCity.region, ...(regionCity.city ? { city: regionCity.city } : {}) } : {}),
          ...(isMandoob && fieldValues.service_scope === "intercity" && fromRegionCity.region ? { from_region: fromRegionCity.region, ...(fromRegionCity.city ? { from_city: fromRegionCity.city } : {}) } : {}),
          ...(isMandoob && fieldValues.service_scope === "intercity" && toRegionCity.region ? { to_region: toRegionCity.region, ...(toRegionCity.city ? { to_city: toRegionCity.city } : {}) } : {}),
          ...(isMandoob && fieldValues.service_scope === "intercity" && additionalCities.length > 0 ? { additional_cities: additionalCities } : {}),
        });

    const res = await fetch("/api/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        ownerPhone,
        images,
        location: (!catDef.isRoute || mandoobInCity) ? (location.address || undefined) : undefined,
        lat: (!catDef.isRoute || mandoobInCity) ? location.lat : undefined,
        lng: (!catDef.isRoute || mandoobInCity) ? location.lng : undefined,
        fromPlace: (catDef.isRoute && !mandoobInCity) ? fromLocation.address : undefined,
        toPlace: (catDef.isRoute && !mandoobInCity) ? toLocation.address : undefined,
        fromLat: (catDef.isRoute && !mandoobInCity) ? fromLocation.lat : undefined,
        fromLng: (catDef.isRoute && !mandoobInCity) ? fromLocation.lng : undefined,
        toLat: (catDef.isRoute && !mandoobInCity) ? toLocation.lat : undefined,
        toLng: (catDef.isRoute && !mandoobInCity) ? toLocation.lng : undefined,
        viaPlace: catDef.hasWaypoint ? (viaLocation.address || undefined) : undefined,
        viaLat: catDef.hasWaypoint ? viaLocation.lat : undefined,
        viaLng: catDef.hasWaypoint ? viaLocation.lng : undefined,
        attributes,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      if (data.code === "NEEDS_SUBSCRIPTION") setRemainingFree(0);
      setError(data.message ?? "تعذّر نشر الإعلان");
      setStep("details");
      return;
    }
    router.push(`/listing/${data.listing.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-display font-bold text-navy mb-1">نشر إعلان جديد</h1>

      {hasActiveSubscription ? (
        <div className="mb-6 rounded-xl border border-teal/30 bg-sand p-3 flex items-center gap-2 text-sm text-ink">
          <CheckCircle2 className="w-4 h-4 text-teal shrink-0" />
          اشتراكك بباقة <span className="font-bold text-teal">{subscriptionPlanName}</span> فعّال — نشر غير محدود
          {subscriptionExpiresAt && (
            <> حتى <span className="font-num">{new Date(subscriptionExpiresAt).toLocaleDateString("ar")}</span></>
          )}
          .
        </div>
      ) : remainingFree > 0 ? (
        <div className="mb-6 rounded-xl border border-teal/30 bg-sand p-3 flex items-center gap-2 text-sm text-ink">
          <Gift className="w-4 h-4 text-teal shrink-0" />
          لديك <span className="font-bold text-teal font-num">{remainingFree}</span> من إعلاناتك المجانية متبقية.
        </div>
      ) : (
        <div className="mb-6 rounded-xl border border-amber/40 bg-sand p-4 flex flex-col gap-3">
          <p className="text-sm text-ink">
            استخدمت إعلاناتك المجانية الثلاثة. اشترِ إطارًا لإعلان واحد أو اشترك بباقة لتنشر بلا حدود.
          </p>
          <a
            href="/pricing"
            className="rounded-xl py-2.5 font-bold bg-teal text-white text-center hover:bg-teal-deep transition-colors"
          >
            عرض باقات الاشتراك
          </a>
        </div>
      )}

      {step === "details" && (
        <div className={`flex flex-col gap-3 ${!hasQuota ? "opacity-50 pointer-events-none" : ""}`}>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <label className="text-sm font-medium text-ink">
            القسم
            <select
              value={form.category}
              onChange={(e) => resetCategoryState(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal bg-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium text-ink">
            {titleLabel}
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
              placeholder="مثال: شقة مفروشة قريبة من الحرم" />
          </label>
          <label className="text-sm font-medium text-ink">
            الوصف
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
              className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
              placeholder="اكتب تفاصيل تهم المستأجر أو المستفيد من الخدمة" />
          </label>
          <label className="text-sm font-medium text-ink">
            السعر ({currencySymbol})
            <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal"
              placeholder="0" />
          </label>

          {isCars ? (
            <>
              <CarAttributeFields values={carAttrs} onChange={setCarAttrs} />
              <label className="text-sm font-medium text-ink">
                الممشى (كم)
                <input type="number" value={mileage} onChange={(e) => setMileage(e.target.value)}
                  placeholder="مثال: 45000"
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal" />
              </label>
            </>
          ) : (
            fields && <CategoryFieldsForm fields={fields} values={fieldValues} onChange={setFieldValues} mode="post" />
          )}

          {catDef.isRoute && !mandoobInCity ? (
            <>
              <LocationPicker label="مكان الانطلاق" value={fromLocation} onChange={setFromLocation} />
              {isMandoob && fieldValues.service_scope === "intercity" && (
                <RegionCityField value={fromRegionCity} onChange={setFromRegionCity} regionLabel="منطقة الانطلاق" cityLabel="مدينة الانطلاق" />
              )}
              {catDef.hasWaypoint && (!isMandoob || fieldValues.service_scope === "intercity") && (
                <LocationPicker label="مروراً بـ (اختياري)" value={viaLocation} onChange={setViaLocation} />
              )}
              <LocationPicker label="الوجهة النهائية" value={toLocation} onChange={setToLocation} />
              {isMandoob && fieldValues.service_scope === "intercity" && (
                <>
                  <RegionCityField value={toRegionCity} onChange={setToRegionCity} regionLabel="منطقة الوصول" cityLabel="مدينة الوصول" />
                  <TagListField
                    label="مدن إضافية يخدمها (غير محدود)"
                    placeholder="اكتب اسم مدينة واضغط إضافة"
                    values={additionalCities}
                    onChange={setAdditionalCities}
                  />
                </>
              )}
            </>
          ) : mandoobInCity ? (
            <LocationPicker label="مكان التواجد (اختياري)" value={location} onChange={setLocation} />
          ) : (
            <>
              <LocationPicker label="الموقع" value={location} onChange={setLocation} />
              {!isCars && <RegionCityField value={regionCity} onChange={setRegionCity} />}
            </>
          )}

          <ImageUploader images={images} onChange={setImages} />

          <div className="flex gap-3">
            <label className="text-sm font-medium text-ink flex-1">
              اسمك
              <input value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal" />
            </label>
            <label className="text-sm font-medium text-ink flex-1">
              رقم التواصل (واتساب)
              <input disabled value={ownerPhone}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm bg-sand text-muted cursor-not-allowed" />
              <span className="text-xs text-muted">يُستخدم رقم حسابك تلقائياً — لتغييره، عدّله من صفحة "حسابي".</span>
            </label>
          </div>

          <button
            disabled={!canPublish || !hasQuota}
            onClick={publish}
            className="mt-2 w-full rounded-xl py-3 font-bold disabled:opacity-40 bg-navy text-white hover:bg-navy-deep transition-colors"
          >
            نشر الإعلان
          </button>
        </div>
      )}

      {step === "publishing" && <p className="text-sm text-muted">جارٍ نشر الإعلان...</p>}
    </div>
  );
}
