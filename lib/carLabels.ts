import {
  CAR_LISTING_TYPES, CAR_VEHICLE_TYPES, CAR_IMPORT_SPECS,
  CAR_TRANSMISSIONS, CAR_CYLINDERS, CAR_COLORS, Option,
} from "./carData";
import { OMAN_REGIONS, OMAN_CITIES } from "./omanLocations";

function findLabel(options: Option[], value?: string): string | undefined {
  return options.find((o) => o.value === value)?.label;
}

export interface Spec {
  label: string;
  value: string;
}

export function getCarSpecs(attributes: unknown): Spec[] {
  if (!attributes || typeof attributes !== "object") return [];
  const a = attributes as Record<string, string | number>;
  const specs: Spec[] = [];
  const push = (label: string, value?: string) => {
    if (value) specs.push({ label, value });
  };

  push("نوع الإعلان", findLabel(CAR_LISTING_TYPES, a.listing_type as string));
  if (a.listing_type === "rent") {
    const RENTAL_PERIOD_LABELS: Record<string, string> = { daily: "يومي", monthly: "شهري", yearly: "سنوي" };
    push("مدة الإيجار", RENTAL_PERIOD_LABELS[a.rental_period as string]);
  }
  push("نوع المركبة", findLabel(CAR_VEHICLE_TYPES, a.vehicle_type as string));
  push("الصانع", a.make as string);
  push("الطراز", a.model as string);
  push("سنة الصنع", a.year as string);
  push("المواصفات", findLabel(CAR_IMPORT_SPECS, a.import_spec as string));
  push("ناقل الحركة", findLabel(CAR_TRANSMISSIONS, a.transmission as string));
  push("عدد الاسطوانات", findLabel(CAR_CYLINDERS, a.cylinders as string));
  if (a.mileage) specs.push({ label: "الممشى", value: `${a.mileage} كم` });
  push("اللون الخارجي", findLabel(CAR_COLORS, a.exterior_color as string));
  push("اللون الداخلي", findLabel(CAR_COLORS, a.interior_color as string));
  const regionLabel = findLabel(OMAN_REGIONS, a.region as string);
  push("المنطقة", regionLabel);
  if (a.region) push("المدينة", findLabel(OMAN_CITIES[a.region as string] ?? [], a.city as string));

  return specs;
}
