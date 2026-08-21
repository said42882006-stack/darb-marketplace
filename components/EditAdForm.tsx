"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "@/lib/constants";
import { parsePhoneNumber } from "@/lib/countries";
import { currencySymbolFor } from "@/lib/countryPricing";
import ImageUploader from "./ImageUploader";
import LocationPicker, { LocationValue } from "./LocationPicker";

export default function EditAdForm({
  listingId,
  category,
  initialTitle,
  initialDescription,
  initialPrice,
  initialImages,
  initialOwnerPhone,
  initialLocation,
  initialFromPlace,
  initialToPlace,
}: {
  listingId: string;
  category: string;
  initialTitle: string;
  initialDescription: string;
  initialPrice: number;
  initialImages: string[];
  initialOwnerPhone: string;
  initialLocation: string;
  initialFromPlace: string;
  initialToPlace: string;
}) {
  const router = useRouter();
  const currencySymbol = currencySymbolFor(initialOwnerPhone ? parsePhoneNumber(initialOwnerPhone).country.code : "OM");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [images, setImages] = useState<string[]>(initialImages);
  const [location, setLocation] = useState<LocationValue>({ address: initialLocation, lat: null, lng: null });
  const [fromLocation, setFromLocation] = useState<LocationValue>({ address: initialFromPlace, lat: null, lng: null });
  const [toLocation, setToLocation] = useState<LocationValue>({ address: initialToPlace, lat: null, lng: null });

  const [form, setForm] = useState({
    title: initialTitle,
    description: initialDescription,
    price: String(initialPrice),
    ownerPhone: initialOwnerPhone,
  });

  const catDef = CATEGORIES.find((c) => c.id === category)!;
  const isMandoob = category === "mandoob";
  const titleLabel =
    category === "hotels" ? "اسم الفندق" :
    category === "chalets" ? "اسم الشاليه" :
    category === "resorts" ? "اسم المنتجع" :
    "عنوان الإعلان";
  const canSave =
    form.title &&
    form.description &&
    form.price &&
    (catDef.isRoute && !isMandoob ? fromLocation.address && toLocation.address : true);

  const save = async () => {
    setSaving(true);
    setError("");
    const res = await fetch(`/api/listings/${listingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        description: form.description,
        price: form.price,
        images,
        ownerPhone: form.ownerPhone,
        location: (!catDef.isRoute || isMandoob) ? (location.address || undefined) : undefined,
        lat: (!catDef.isRoute || isMandoob) ? location.lat : undefined,
        lng: (!catDef.isRoute || isMandoob) ? location.lng : undefined,
        fromPlace: (catDef.isRoute && !isMandoob) ? fromLocation.address : undefined,
        toPlace: (catDef.isRoute && !isMandoob) ? toLocation.address : undefined,
      }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok || !data.success) {
      setError(data.message ?? "تعذّر حفظ التعديلات");
      return;
    }
    router.push(`/listing/${listingId}`);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-display font-bold text-navy mb-1">تعديل الإعلان</h1>
      <p className="text-sm text-muted mb-6">{catDef.label}</p>

      <div className="flex flex-col gap-3">
        {error && <p className="text-sm text-red-600">{error}</p>}
        <label className="text-sm font-medium text-ink">
          {titleLabel}
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal" />
        </label>
        <label className="text-sm font-medium text-ink">
          الوصف
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal" />
        </label>
        <label className="text-sm font-medium text-ink">
          السعر ({currencySymbol})
          <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal" />
        </label>

        {catDef.isRoute && !isMandoob ? (
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <LocationPicker label="مكان الاستلام" value={fromLocation} onChange={setFromLocation} />
            </div>
            <div className="flex-1">
              <LocationPicker label="مكان التوصيل" value={toLocation} onChange={setToLocation} />
            </div>
          </div>
        ) : isMandoob ? (
          <LocationPicker label="مكان التواجد (اختياري)" value={location} onChange={setLocation} />
        ) : (
          <LocationPicker label="الموقع" value={location} onChange={setLocation} />
        )}

        <ImageUploader images={images} onChange={setImages} />

        <label className="text-sm font-medium text-ink">
          رقم التواصل (واتساب)
          <input value={form.ownerPhone} onChange={(e) => setForm({ ...form, ownerPhone: e.target.value })}
            className="mt-1 w-full rounded-lg border border-line px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal" />
        </label>

        <button
          disabled={!canSave || saving}
          onClick={save}
          className="mt-2 w-full rounded-xl py-3 font-bold disabled:opacity-40 bg-navy text-white hover:bg-navy-deep transition-colors"
        >
          {saving ? "جارٍ الحفظ..." : "حفظ التعديلات"}
        </button>
      </div>
    </div>
  );
}
