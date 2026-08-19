import { CategoryId } from "./constants";
import { Option } from "./carData";

export type FieldType = "select" | "multi_select" | "number_range" | "stepper" | "time";

export interface AttrField {
  key: string;
  label: string;
  type: FieldType;
  options?: Option[]; // required for type "select" / "multi_select"
  unit?: string; // for number_range, e.g. "م²" or "قدم"
  showIf?: { key: string; value: string }; // only rendered when another field in the same group has this value
  min?: number; // for "stepper"
  max?: number; // for "stepper"
}

const YES_NO: Option[] = [
  { value: "yes", label: "نعم" },
  { value: "no", label: "لا" },
];

const RENTAL_PERIOD_OPTIONS: Option[] = [
  { value: "daily", label: "يومي" },
  { value: "monthly", label: "شهري" },
  { value: "yearly", label: "سنوي" },
];
// Only shown when listing_type=rent — never mixed with sale listings, since a
// sold item has no "rental period". Categories without a listing_type choice
// at all (chalets/resorts/hotels — always rentals) show it unconditionally.
const RENTAL_PERIOD_CONDITIONAL: AttrField = {
  key: "rental_period", label: "مدة الإيجار", type: "select", options: RENTAL_PERIOD_OPTIONS,
  showIf: { key: "listing_type", value: "rent" },
};
const RENTAL_PERIOD_ALWAYS: AttrField = {
  key: "rental_period", label: "مدة الإيجار", type: "select", options: RENTAL_PERIOD_OPTIONS,
};

export const AMENITIES_OPTIONS: Option[] = [
  { value: "wifi", label: "واي فاي" },
  { value: "pool", label: "مسبح" },
  { value: "parking", label: "موقف سيارات" },
  { value: "ac", label: "تكييف" },
  { value: "kitchen", label: "مطبخ" },
  { value: "breakfast", label: "إفطار مجاني" },
  { value: "sea_view", label: "إطلالة بحرية" },
  { value: "gym", label: "صالة رياضية" },
  { value: "security", label: "أمن على مدار الساعة" },
  { value: "pets_allowed", label: "يسمح بالحيوانات الأليفة" },
  { value: "elevator", label: "مصعد" },
  { value: "washing_machine", label: "غسالة ملابس" },
];

export const CATEGORY_FIELDS: Partial<Record<CategoryId, AttrField[]>> = {
  real_estate: [
    { key: "listing_type", label: "نوع الإعلان", type: "select", options: [
      { value: "rent", label: "للإيجار" }, { value: "sell", label: "للبيع" },
    ] },
    RENTAL_PERIOD_CONDITIONAL,
    { key: "property_type", label: "نوع العقار", type: "select", options: [
      { value: "apartment", label: "شقة" }, { value: "villa", label: "فيلا" },
      { value: "house", label: "منزل" },
      { value: "office", label: "مكتب" }, { value: "shop", label: "محل تجاري" },
      { value: "warehouse", label: "مستودع" },
    ] },
    { key: "bedrooms", label: "عدد الغرف", type: "stepper", min: 0, max: 10 },
    { key: "bathrooms", label: "عدد الحمامات", type: "stepper", min: 1, max: 10 },
    { key: "beds", label: "عدد الأسرّة", type: "stepper", min: 0, max: 10 },
    { key: "furnished", label: "مفروشة", type: "select", options: YES_NO },
    { key: "area", label: "المساحة", type: "number_range", unit: "م²" },
    { key: "amenities", label: "المرافق", type: "multi_select", options: AMENITIES_OPTIONS },
  ],
  land: [
    { key: "listing_type", label: "نوع الإعلان", type: "select", options: [
      { value: "rent", label: "للإيجار" }, { value: "sell", label: "للبيع" },
    ] },
    RENTAL_PERIOD_CONDITIONAL,
    { key: "land_type", label: "نوع الأرض", type: "select", options: [
      { value: "residential", label: "سكنية" }, { value: "commercial", label: "تجارية" },
      { value: "agricultural", label: "زراعية" }, { value: "industrial", label: "صناعية" },
    ] },
    { key: "area", label: "المساحة", type: "number_range", unit: "م²" },
    { key: "street_facing", label: "مطلة على شارع", type: "select", options: YES_NO },
    { key: "utilities", label: "الخدمات المتوفرة", type: "multi_select", options: [
      { value: "electricity", label: "كهرباء" }, { value: "water", label: "ماء" },
      { value: "sewage", label: "صرف صحي" }, { value: "road", label: "طريق معبّد" },
    ] },
  ],
  chalets: [
    RENTAL_PERIOD_ALWAYS,
    { key: "bedrooms", label: "عدد الغرف", type: "stepper", min: 1, max: 10 },
    { key: "bathrooms", label: "عدد الحمامات", type: "stepper", min: 1, max: 10 },
    { key: "beds", label: "عدد الأسرّة", type: "stepper", min: 1, max: 10 },
    { key: "pool", label: "مسبح خاص", type: "select", options: YES_NO },
    { key: "capacity", label: "عدد الأشخاص", type: "number_range" },
    { key: "amenities", label: "المرافق", type: "multi_select", options: AMENITIES_OPTIONS },
  ],
  resorts: [
    RENTAL_PERIOD_ALWAYS,
    { key: "rating", label: "تصنيف النجوم", type: "select", options: [
      { value: "3", label: "3 نجوم" }, { value: "4", label: "4 نجوم" }, { value: "5", label: "5 نجوم" },
    ] },
    { key: "meal_plan", label: "نظام الإقامة", type: "select", options: [
      { value: "room_only", label: "إقامة فقط" }, { value: "breakfast", label: "مع الإفطار" },
      { value: "half_board", label: "نصف إقامة" }, { value: "full_board", label: "إقامة كاملة" },
    ] },
    { key: "bedrooms", label: "عدد الغرف", type: "stepper", min: 1, max: 10 },
    { key: "bathrooms", label: "عدد الحمامات", type: "stepper", min: 1, max: 10 },
    { key: "beds", label: "عدد الأسرّة", type: "stepper", min: 1, max: 10 },
    { key: "capacity", label: "عدد الأشخاص", type: "number_range" },
    { key: "amenities", label: "المرافق", type: "multi_select", options: AMENITIES_OPTIONS },
  ],
  hotels: [
    RENTAL_PERIOD_ALWAYS,
    { key: "rating", label: "تصنيف النجوم", type: "select", options: [
      { value: "3", label: "3 نجوم" }, { value: "4", label: "4 نجوم" }, { value: "5", label: "5 نجوم" },
    ] },
    { key: "room_type", label: "نوع الغرفة", type: "select", options: [
      { value: "single", label: "فردية" }, { value: "double", label: "مزدوجة" }, { value: "suite", label: "جناح" },
    ] },
    { key: "bedrooms", label: "عدد الغرف", type: "stepper", min: 1, max: 10 },
    { key: "bathrooms", label: "عدد الحمامات", type: "stepper", min: 1, max: 10 },
    { key: "beds", label: "عدد الأسرّة", type: "stepper", min: 1, max: 10 },
    { key: "amenities", label: "المرافق", type: "multi_select", options: AMENITIES_OPTIONS },
  ],
  bikes: [
    { key: "listing_type", label: "نوع الإعلان", type: "select", options: [
      { value: "rent", label: "للإيجار" }, { value: "sell", label: "للبيع" },
    ] },
    RENTAL_PERIOD_CONDITIONAL,
    { key: "bike_type", label: "نوع الدراجة", type: "select", options: [
      { value: "bicycle", label: "هوائية" }, { value: "motorcycle", label: "نارية" },
    ] },
    { key: "brand", label: "الماركة", type: "select", options: [
      { value: "honda", label: "هوندا" }, { value: "yamaha", label: "ياماها" }, { value: "kawasaki", label: "كاواساكي" },
      { value: "suzuki", label: "سوزوكي" }, { value: "ducati", label: "دوكاتي" }, { value: "harley", label: "هارلي ديفيدسون" },
      { value: "bmw", label: "بي إم دبليو" }, { value: "trek", label: "تريك" }, { value: "giant", label: "جاينت" },
      { value: "other", label: "أخرى" },
    ] },
    { key: "engine_cc", label: "سعة المحرك (للنارية)", type: "select", options: [
      { value: "125", label: "125cc" }, { value: "150", label: "150cc" }, { value: "250", label: "250cc" },
      { value: "400", label: "400cc" }, { value: "600+", label: "600cc فأكثر" },
    ] },
    { key: "year", label: "سنة الصنع", type: "number_range" },
  ],
  boats: [
    { key: "listing_type", label: "نوع الإعلان", type: "select", options: [
      { value: "rent", label: "للإيجار" }, { value: "sell", label: "للبيع" },
    ] },
    RENTAL_PERIOD_CONDITIONAL,
    { key: "boat_type", label: "نوع القارب", type: "select", options: [
      { value: "fishing", label: "صيد" }, { value: "leisure", label: "نزهة" },
      { value: "jetski", label: "جيت سكي" }, { value: "yacht", label: "يخت" },
    ] },
    { key: "engine_type", label: "نوع المحرك", type: "select", options: [
      { value: "outboard", label: "خارجي" }, { value: "inboard", label: "داخلي" }, { value: "none", label: "بدون محرك" },
    ] },
    { key: "length", label: "الطول", type: "number_range", unit: "قدم" },
    { key: "capacity", label: "عدد الأشخاص", type: "number_range" },
  ],
  mandoob: [
    { key: "service_scope", label: "نطاق الخدمة", type: "select", options: [
      { value: "in_city", label: "داخل المدينة" }, { value: "intercity", label: "بين المدن" },
    ] },
    { key: "available_from", label: "متوفر من الساعة", type: "time",
      showIf: { key: "service_scope", value: "in_city" } },
    { key: "available_to", label: "إلى الساعة", type: "time",
      showIf: { key: "service_scope", value: "in_city" } },
    { key: "availability", label: "التوفر", type: "select", options: [
      { value: "immediate", label: "فوري" }, { value: "on_request", label: "حسب الطلب" }, { value: "scheduled", label: "بموعد محدد" },
    ] },
  ],
  transport: [
    { key: "vehicle_type", label: "نوع المركبة", type: "select", options: [
      { value: "box_truck", label: "شاحنة صندوق" }, { value: "flatbed", label: "دبل/ستيك" },
      { value: "pickup", label: "بكب" }, { value: "other", label: "أخرى" },
    ] },
    { key: "capacity_tons", label: "الحمولة", type: "number_range", unit: "طن" },
    { key: "availability", label: "التوفر", type: "select", options: [
      { value: "immediate", label: "فوري" }, { value: "on_request", label: "حسب الطلب" }, { value: "scheduled", label: "بموعد محدد" },
    ] },
  ],
  cranes: [
    { key: "crane_type", label: "نوع السطحة/الونش", type: "select", options: [
      { value: "flatbed_tow", label: "سطحة هيدروليكية" }, { value: "wheel_lift", label: "ونش سحب" },
      { value: "heavy_tow", label: "سطحة نقل ثقيل" }, { value: "car_crane", label: "رافعة تحميل سيارات" },
    ] },
    { key: "capacity_tons", label: "الحمولة القصوى", type: "number_range", unit: "طن" },
  ],
  heavy_equipment: [
    { key: "listing_type", label: "نوع الإعلان", type: "select", options: [
      { value: "rent", label: "للإيجار" }, { value: "sell", label: "للبيع" },
    ] },
    { key: "rate_unit", label: "وحدة تسعير الإيجار", type: "select", options: [
      { value: "hourly", label: "بالساعة" }, { value: "daily", label: "باليوم" },
    ], showIf: { key: "listing_type", value: "rent" } },
    RENTAL_PERIOD_CONDITIONAL,
    { key: "equipment_type", label: "نوع المعدة", type: "select", options: [
      { value: "excavator", label: "حفارة" }, { value: "bulldozer", label: "بلدوزر" },
      { value: "loader", label: "لودر" }, { value: "forklift", label: "رافعة شوكية" },
      { value: "roller", label: "دحّالة" }, { value: "generator", label: "مولّد كهرباء" }, { value: "other", label: "أخرى" },
    ] },
    { key: "brand", label: "الماركة", type: "select", options: [
      { value: "caterpillar", label: "كاتربيلر" }, { value: "komatsu", label: "كوماتسو" }, { value: "volvo", label: "فولفو" },
      { value: "jcb", label: "جي سي بي" }, { value: "hitachi", label: "هيتاشي" }, { value: "other", label: "أخرى" },
    ] },
    { key: "condition", label: "الحالة", type: "select", options: [
      { value: "new", label: "جديدة" }, { value: "used", label: "مستعملة" },
    ] },
  ],
  caravan: [
    { key: "listing_type", label: "نوع الإعلان", type: "select", options: [
      { value: "rent", label: "للإيجار" }, { value: "sell", label: "للبيع" },
    ] },
    RENTAL_PERIOD_CONDITIONAL,
    { key: "caravan_size", label: "الحجم", type: "select", options: [
      { value: "small", label: "صغير" }, { value: "medium", label: "متوسط" }, { value: "large", label: "كبير" },
    ] },
    { key: "sleeps", label: "عدد الأسرّة", type: "number_range" },
  ],
};

export function fieldOptionLabel(field: AttrField, value?: string): string | undefined {
  return field.options?.find((o) => o.value === value)?.label;
}
