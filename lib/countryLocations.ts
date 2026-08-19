import { Option, OMAN_REGIONS, OMAN_CITIES } from "./omanLocations";

export interface CountryLocationData {
  regions: Option[];
  cities: Record<string, Option[]>;
}

// Real administrative divisions (regions/governorates) and their major
// cities/districts, for every country in NEIGHBOR_COUNTRIES. Used to drive
// the region/city pickers dynamically based on the signed-in user's own
// registered country (derived from their phone number's dial code).

const SA_REGIONS: Option[] = [
  { value: "riyadh", label: "الرياض" },
  { value: "makkah", label: "مكة المكرمة" },
  { value: "madinah", label: "المدينة المنورة" },
  { value: "eastern", label: "المنطقة الشرقية" },
  { value: "qassim", label: "القصيم" },
  { value: "asir", label: "عسير" },
  { value: "tabuk", label: "تبوك" },
  { value: "hail", label: "حائل" },
  { value: "northern_borders", label: "الحدود الشمالية" },
  { value: "jazan", label: "جازان" },
  { value: "najran", label: "نجران" },
  { value: "al_baha", label: "الباحة" },
  { value: "al_jawf", label: "الجوف" },
];
const SA_CITIES: Record<string, Option[]> = {
  riyadh: [
    { value: "riyadh_city", label: "الرياض" },
    { value: "kharj", label: "الخرج" },
    { value: "diriyah", label: "الدرعية" },
    { value: "majmaah", label: "المجمعة" },
    { value: "zulfi", label: "الزلفي" },
    { value: "wadi_dawasir", label: "وادي الدواسر" },
  ],
  makkah: [
    { value: "jeddah", label: "جدة" },
    { value: "makkah_city", label: "مكة المكرمة" },
    { value: "taif", label: "الطائف" },
    { value: "rabigh", label: "رابغ" },
    { value: "jumum", label: "الجموم" },
  ],
  madinah: [
    { value: "madinah_city", label: "المدينة المنورة" },
    { value: "yanbu", label: "ينبع" },
    { value: "ula", label: "العلا" },
    { value: "badr", label: "بدر" },
  ],
  eastern: [
    { value: "dammam", label: "الدمام" },
    { value: "khobar", label: "الخبر" },
    { value: "dhahran", label: "الظهران" },
    { value: "jubail", label: "الجبيل" },
    { value: "ahsa", label: "الأحساء" },
    { value: "qatif", label: "القطيف" },
    { value: "hafr_albatin", label: "حفر الباطن" },
  ],
  qassim: [
    { value: "buraydah", label: "بريدة" },
    { value: "unaizah", label: "عنيزة" },
    { value: "rass", label: "الرس" },
    { value: "bukayriyah", label: "البكيرية" },
  ],
  asir: [
    { value: "abha", label: "أبها" },
    { value: "khamis_mushait", label: "خميس مشيط" },
    { value: "bisha", label: "بيشة" },
    { value: "namas", label: "النماص" },
    { value: "muhayil", label: "محايل عسير" },
  ],
  tabuk: [
    { value: "tabuk_city", label: "تبوك" },
    { value: "wajh", label: "الوجه" },
    { value: "duba", label: "ضباء" },
    { value: "tayma", label: "تيماء" },
  ],
  hail: [
    { value: "hail_city", label: "حائل" },
    { value: "baqaa", label: "بقعاء" },
    { value: "ghazalah", label: "الغزالة" },
  ],
  northern_borders: [
    { value: "arar", label: "عرعر" },
    { value: "rafha", label: "رفحاء" },
    { value: "turaif", label: "طريف" },
  ],
  jazan: [
    { value: "jazan_city", label: "جازان" },
    { value: "sabya", label: "صبيا" },
    { value: "abu_arish", label: "أبو عريش" },
    { value: "samtah", label: "صامطة" },
  ],
  najran: [
    { value: "najran_city", label: "نجران" },
    { value: "sharurah", label: "شرورة" },
  ],
  al_baha: [
    { value: "baha_city", label: "الباحة" },
    { value: "baljurashi", label: "بلجرشي" },
    { value: "mandaq", label: "المندق" },
  ],
  al_jawf: [
    { value: "sakaka", label: "سكاكا" },
    { value: "qurayyat", label: "القريات" },
    { value: "dawmat_jandal", label: "دومة الجندل" },
  ],
};

const AE_REGIONS: Option[] = [
  { value: "abu_dhabi", label: "أبوظبي" },
  { value: "dubai", label: "دبي" },
  { value: "sharjah", label: "الشارقة" },
  { value: "ajman", label: "عجمان" },
  { value: "umm_alquwain", label: "أم القيوين" },
  { value: "ras_alkhaimah", label: "رأس الخيمة" },
  { value: "fujairah", label: "الفجيرة" },
];
const AE_CITIES: Record<string, Option[]> = {
  abu_dhabi: [
    { value: "abu_dhabi_city", label: "أبوظبي" },
    { value: "al_ain", label: "العين" },
    { value: "madinat_zayed", label: "مدينة زايد" },
    { value: "ruwais", label: "الرويس" },
  ],
  dubai: [{ value: "dubai_city", label: "دبي" }],
  sharjah: [
    { value: "sharjah_city", label: "الشارقة" },
    { value: "khorfakkan", label: "خورفكان" },
    { value: "kalba", label: "كلباء" },
    { value: "dibba_hisn", label: "دبا الحصن" },
  ],
  ajman: [{ value: "ajman_city", label: "عجمان" }],
  umm_alquwain: [{ value: "umm_alquwain_city", label: "أم القيوين" }],
  ras_alkhaimah: [
    { value: "ras_alkhaimah_city", label: "رأس الخيمة" },
    { value: "rams", label: "الرمس" },
  ],
  fujairah: [
    { value: "fujairah_city", label: "الفجيرة" },
    { value: "dibba_fujairah", label: "دبا الفجيرة" },
  ],
};

const QA_REGIONS: Option[] = [
  { value: "doha", label: "الدوحة" },
  { value: "al_rayyan", label: "الريان" },
  { value: "al_wakrah", label: "الوكرة" },
  { value: "umm_salal", label: "أم صلال" },
  { value: "al_khor", label: "الخور والذخيرة" },
  { value: "al_daayen", label: "الضعاين" },
  { value: "al_shamal", label: "الشمال" },
  { value: "al_shahaniya", label: "الشحانية" },
];
const QA_CITIES: Record<string, Option[]> = {
  doha: [{ value: "doha_city", label: "الدوحة" }],
  al_rayyan: [
    { value: "rayyan_city", label: "الريان" },
    { value: "mesaieed", label: "مسيعيد" },
  ],
  al_wakrah: [{ value: "wakrah_city", label: "الوكرة" }],
  umm_salal: [{ value: "umm_salal_city", label: "أم صلال" }],
  al_khor: [
    { value: "khor_city", label: "الخور" },
    { value: "dhakira", label: "الذخيرة" },
  ],
  al_daayen: [{ value: "daayen_city", label: "الضعاين" }],
  al_shamal: [{ value: "madinat_shamal", label: "مدينة الشمال" }],
  al_shahaniya: [{ value: "shahaniya_city", label: "الشحانية" }],
};

const KW_REGIONS: Option[] = [
  { value: "capital", label: "العاصمة" },
  { value: "hawalli", label: "حولي" },
  { value: "farwaniya", label: "الفروانية" },
  { value: "mubarak_alkabeer", label: "مبارك الكبير" },
  { value: "ahmadi", label: "الأحمدي" },
  { value: "jahra", label: "الجهراء" },
];
const KW_CITIES: Record<string, Option[]> = {
  capital: [
    { value: "kuwait_city", label: "مدينة الكويت" },
    { value: "qibla", label: "القبلة" },
    { value: "sharq", label: "الشرق" },
    { value: "dasman", label: "دسمان" },
  ],
  hawalli: [
    { value: "hawalli_city", label: "حولي" },
    { value: "salmiya", label: "السالمية" },
    { value: "jabriya", label: "الجابرية" },
  ],
  farwaniya: [
    { value: "farwaniya_city", label: "الفروانية" },
    { value: "jleeb_shuyoukh", label: "جليب الشيوخ" },
    { value: "ardiya", label: "العارضية" },
  ],
  mubarak_alkabeer: [
    { value: "mubarak_city", label: "مبارك الكبير" },
    { value: "abu_ftaira", label: "أبو فطيرة" },
    { value: "sabah_salem", label: "صباح السالم" },
  ],
  ahmadi: [
    { value: "ahmadi_city", label: "الأحمدي" },
    { value: "fahaheel", label: "الفحيحيل" },
    { value: "mangaf", label: "المنقف" },
    { value: "fintas", label: "الفنطاس" },
  ],
  jahra: [
    { value: "jahra_city", label: "الجهراء" },
    { value: "qasr", label: "القصر" },
    { value: "naeem", label: "النعيم" },
  ],
};

const BH_REGIONS: Option[] = [
  { value: "capital", label: "العاصمة" },
  { value: "muharraq", label: "المحرق" },
  { value: "southern", label: "الجنوبية" },
  { value: "northern", label: "الشمالية" },
];
const BH_CITIES: Record<string, Option[]> = {
  capital: [{ value: "manama", label: "المنامة" }],
  muharraq: [
    { value: "muharraq_city", label: "المحرق" },
    { value: "hidd", label: "الحد" },
    { value: "arad", label: "عراد" },
  ],
  southern: [
    { value: "riffa", label: "الرفاع" },
    { value: "isa_town", label: "مدينة عيسى" },
    { value: "sitra", label: "سترة" },
    { value: "awali", label: "عوالي" },
  ],
  northern: [
    { value: "hamad_town", label: "مدينة حمد" },
    { value: "saar", label: "سار" },
    { value: "budaiya", label: "البديع" },
    { value: "jidhafs", label: "جدحفص" },
  ],
};

const YE_REGIONS: Option[] = [
  { value: "sanaa_capital", label: "أمانة العاصمة (صنعاء)" },
  { value: "sanaa", label: "صنعاء (المحافظة)" },
  { value: "aden", label: "عدن" },
  { value: "taiz", label: "تعز" },
  { value: "hodeidah", label: "الحديدة" },
  { value: "ibb", label: "إب" },
  { value: "dhamar", label: "ذمار" },
  { value: "hadhramaut", label: "حضرموت" },
  { value: "lahj", label: "لحج" },
  { value: "abyan", label: "أبين" },
  { value: "shabwah", label: "شبوة" },
  { value: "al_bayda", label: "البيضاء" },
  { value: "hajjah", label: "حجة" },
  { value: "saada", label: "صعدة" },
  { value: "amran", label: "عمران" },
  { value: "al_mahwit", label: "المحويت" },
  { value: "al_jawf", label: "الجوف" },
  { value: "marib", label: "مأرب" },
  { value: "al_dhale", label: "الضالع" },
  { value: "al_mahrah", label: "المهرة" },
  { value: "raymah", label: "ريمة" },
  { value: "socotra", label: "سقطرى" },
];
const YE_CITIES: Record<string, Option[]> = {
  sanaa_capital: [{ value: "sanaa_city", label: "صنعاء" }],
  sanaa: [
    { value: "bani_hushaysh", label: "بني حشيش" },
    { value: "sanhan", label: "سنحان" },
    { value: "hamdan", label: "همدان" },
    { value: "khawlan", label: "خولان" },
  ],
  aden: [{ value: "aden_city", label: "عدن" }],
  taiz: [{ value: "taiz_city", label: "تعز" }],
  hodeidah: [{ value: "hodeidah_city", label: "الحديدة" }],
  ibb: [{ value: "ibb_city", label: "إب" }],
  dhamar: [{ value: "dhamar_city", label: "ذمار" }],
  hadhramaut: [
    { value: "mukalla", label: "المكلا" },
    { value: "seiyun", label: "سيئون" },
    { value: "shibam", label: "شبام" },
  ],
  lahj: [{ value: "lahj_city", label: "لحج" }],
  abyan: [{ value: "zinjibar", label: "زنجبار" }],
  shabwah: [{ value: "ataq", label: "عتق" }],
  al_bayda: [{ value: "bayda_city", label: "البيضاء" }],
  hajjah: [{ value: "hajjah_city", label: "حجة" }],
  saada: [{ value: "saada_city", label: "صعدة" }],
  amran: [{ value: "amran_city", label: "عمران" }],
  al_mahwit: [{ value: "mahwit_city", label: "المحويت" }],
  al_jawf: [{ value: "al_hazm", label: "الحزم" }],
  marib: [{ value: "marib_city", label: "مأرب" }],
  al_dhale: [{ value: "dhale_city", label: "الضالع" }],
  al_mahrah: [{ value: "ghaydah", label: "الغيضة" }],
  raymah: [{ value: "raymah_city", label: "ريمة" }],
  socotra: [{ value: "hadibu", label: "حديبو" }],
};

const JO_REGIONS: Option[] = [
  { value: "amman", label: "عمان" },
  { value: "irbid", label: "إربد" },
  { value: "zarqa", label: "الزرقاء" },
  { value: "balqa", label: "البلقاء" },
  { value: "mafraq", label: "المفرق" },
  { value: "jerash", label: "جرش" },
  { value: "ajloun", label: "عجلون" },
  { value: "madaba", label: "مادبا" },
  { value: "karak", label: "الكرك" },
  { value: "tafilah", label: "الطفيلة" },
  { value: "maan", label: "معان" },
  { value: "aqaba", label: "العقبة" },
];
const JO_CITIES: Record<string, Option[]> = {
  amman: [
    { value: "amman_city", label: "عمان" },
    { value: "jiza", label: "الجيزة" },
    { value: "marka", label: "ماركا" },
  ],
  irbid: [
    { value: "irbid_city", label: "إربد" },
    { value: "ramtha", label: "الرمثا" },
    { value: "husn", label: "الحصن" },
  ],
  zarqa: [
    { value: "zarqa_city", label: "الزرقاء" },
    { value: "rusayfah", label: "الرصيفة" },
    { value: "hashimiyah", label: "الهاشمية" },
  ],
  balqa: [
    { value: "salt", label: "السلط" },
    { value: "fuhais", label: "الفحيص" },
    { value: "mahis", label: "ماحص" },
  ],
  mafraq: [
    { value: "mafraq_city", label: "المفرق" },
    { value: "ruwayshid", label: "الرويشد" },
  ],
  jerash: [{ value: "jerash_city", label: "جرش" }],
  ajloun: [{ value: "ajloun_city", label: "عجلون" }],
  madaba: [{ value: "madaba_city", label: "مادبا" }],
  karak: [{ value: "karak_city", label: "الكرك" }],
  tafilah: [{ value: "tafilah_city", label: "الطفيلة" }],
  maan: [
    { value: "maan_city", label: "معان" },
    { value: "shobak", label: "الشوبك" },
  ],
  aqaba: [{ value: "aqaba_city", label: "العقبة" }],
};

const IQ_REGIONS: Option[] = [
  { value: "baghdad", label: "بغداد" },
  { value: "basra", label: "البصرة" },
  { value: "nineveh", label: "نينوى" },
  { value: "erbil", label: "أربيل" },
  { value: "sulaymaniyah", label: "السليمانية" },
  { value: "dohuk", label: "دهوك" },
  { value: "kirkuk", label: "كركوك" },
  { value: "anbar", label: "الأنبار" },
  { value: "babil", label: "بابل" },
  { value: "dhi_qar", label: "ذي قار" },
  { value: "diyala", label: "ديالى" },
  { value: "salah_aldin", label: "صلاح الدين" },
  { value: "najaf", label: "النجف" },
  { value: "karbala", label: "كربلاء" },
  { value: "wasit", label: "واسط" },
  { value: "maysan", label: "ميسان" },
  { value: "muthanna", label: "المثنى" },
  { value: "qadisiyyah", label: "القادسية" },
  { value: "halabja", label: "حلبجة" },
];
const IQ_CITIES: Record<string, Option[]> = {
  baghdad: [
    { value: "baghdad_city", label: "بغداد" },
    { value: "kadhimiya", label: "الكاظمية" },
    { value: "adhamiyah", label: "الأعظمية" },
  ],
  basra: [
    { value: "basra_city", label: "البصرة" },
    { value: "zubair", label: "الزبير" },
    { value: "faw", label: "الفاو" },
  ],
  nineveh: [
    { value: "mosul", label: "الموصل" },
    { value: "tal_afar", label: "تلعفر" },
  ],
  erbil: [{ value: "erbil_city", label: "أربيل" }],
  sulaymaniyah: [
    { value: "sulaymaniyah_city", label: "السليمانية" },
    { value: "halabja_town", label: "حلبجة" },
  ],
  dohuk: [{ value: "dohuk_city", label: "دهوك" }],
  kirkuk: [{ value: "kirkuk_city", label: "كركوك" }],
  anbar: [
    { value: "ramadi", label: "الرمادي" },
    { value: "fallujah", label: "الفلوجة" },
  ],
  babil: [{ value: "hillah", label: "الحلة" }],
  dhi_qar: [{ value: "nasiriyah", label: "الناصرية" }],
  diyala: [{ value: "baqubah", label: "بعقوبة" }],
  salah_aldin: [
    { value: "tikrit", label: "تكريت" },
    { value: "samarra", label: "سامراء" },
  ],
  najaf: [{ value: "najaf_city", label: "النجف" }],
  karbala: [{ value: "karbala_city", label: "كربلاء" }],
  wasit: [{ value: "kut", label: "الكوت" }],
  maysan: [{ value: "amarah", label: "العمارة" }],
  muthanna: [{ value: "samawah", label: "السماوة" }],
  qadisiyyah: [{ value: "diwaniyah", label: "الديوانية" }],
  halabja: [{ value: "halabja_city", label: "حلبجة" }],
};

const EG_REGIONS: Option[] = [
  { value: "cairo", label: "القاهرة" },
  { value: "giza", label: "الجيزة" },
  { value: "qalyubia", label: "القليوبية" },
  { value: "alexandria", label: "الإسكندرية" },
  { value: "beheira", label: "البحيرة" },
  { value: "kafr_elsheikh", label: "كفر الشيخ" },
  { value: "dakahlia", label: "الدقهلية" },
  { value: "damietta", label: "دمياط" },
  { value: "sharqia", label: "الشرقية" },
  { value: "gharbia", label: "الغربية" },
  { value: "monufia", label: "المنوفية" },
  { value: "port_said", label: "بورسعيد" },
  { value: "ismailia", label: "الإسماعيلية" },
  { value: "suez", label: "السويس" },
  { value: "north_sinai", label: "شمال سيناء" },
  { value: "south_sinai", label: "جنوب سيناء" },
  { value: "beni_suef", label: "بني سويف" },
  { value: "fayoum", label: "الفيوم" },
  { value: "minya", label: "المنيا" },
  { value: "asyut", label: "أسيوط" },
  { value: "sohag", label: "سوهاج" },
  { value: "qena", label: "قنا" },
  { value: "luxor", label: "الأقصر" },
  { value: "aswan", label: "أسوان" },
  { value: "red_sea", label: "البحر الأحمر" },
  { value: "new_valley", label: "الوادي الجديد" },
  { value: "matrouh", label: "مطروح" },
];
const EG_CITIES: Record<string, Option[]> = {
  cairo: [
    { value: "cairo_city", label: "القاهرة" },
    { value: "nasr_city", label: "مدينة نصر" },
    { value: "maadi", label: "المعادي" },
    { value: "new_cairo", label: "القاهرة الجديدة" },
    { value: "heliopolis", label: "مصر الجديدة" },
  ],
  giza: [
    { value: "giza_city", label: "الجيزة" },
    { value: "sixth_october", label: "السادس من أكتوبر" },
    { value: "haram", label: "الهرم" },
  ],
  qalyubia: [
    { value: "banha", label: "بنها" },
    { value: "shubra_khaymah", label: "شبرا الخيمة" },
  ],
  alexandria: [{ value: "alexandria_city", label: "الإسكندرية" }],
  beheira: [
    { value: "damanhur", label: "دمنهور" },
    { value: "kafr_dawwar", label: "كفر الدوار" },
  ],
  kafr_elsheikh: [{ value: "kafr_elsheikh_city", label: "كفر الشيخ" }],
  dakahlia: [
    { value: "mansoura", label: "المنصورة" },
    { value: "talkha", label: "طلخا" },
  ],
  damietta: [{ value: "damietta_city", label: "دمياط" }],
  sharqia: [
    { value: "zagazig", label: "الزقازيق" },
    { value: "tenth_ramadan", label: "العاشر من رمضان" },
  ],
  gharbia: [
    { value: "tanta", label: "طنطا" },
    { value: "mahalla", label: "المحلة الكبرى" },
  ],
  monufia: [{ value: "shibin_elkom", label: "شبين الكوم" }],
  port_said: [{ value: "port_said_city", label: "بورسعيد" }],
  ismailia: [{ value: "ismailia_city", label: "الإسماعيلية" }],
  suez: [{ value: "suez_city", label: "السويس" }],
  north_sinai: [{ value: "arish", label: "العريش" }],
  south_sinai: [
    { value: "sharm_elsheikh", label: "شرم الشيخ" },
    { value: "dahab", label: "دهب" },
  ],
  beni_suef: [{ value: "beni_suef_city", label: "بني سويف" }],
  fayoum: [{ value: "fayoum_city", label: "الفيوم" }],
  minya: [{ value: "minya_city", label: "المنيا" }],
  asyut: [{ value: "asyut_city", label: "أسيوط" }],
  sohag: [{ value: "sohag_city", label: "سوهاج" }],
  qena: [{ value: "qena_city", label: "قنا" }],
  luxor: [{ value: "luxor_city", label: "الأقصر" }],
  aswan: [{ value: "aswan_city", label: "أسوان" }],
  red_sea: [
    { value: "hurghada", label: "الغردقة" },
    { value: "safaga", label: "سفاجا" },
  ],
  new_valley: [{ value: "kharga", label: "الخارجة" }],
  matrouh: [
    { value: "matrouh_city", label: "مرسى مطروح" },
    { value: "salloum", label: "السلوم" },
  ],
};

export const COUNTRY_LOCATIONS: Record<string, CountryLocationData> = {
  OM: { regions: OMAN_REGIONS, cities: OMAN_CITIES },
  SA: { regions: SA_REGIONS, cities: SA_CITIES },
  AE: { regions: AE_REGIONS, cities: AE_CITIES },
  QA: { regions: QA_REGIONS, cities: QA_CITIES },
  KW: { regions: KW_REGIONS, cities: KW_CITIES },
  BH: { regions: BH_REGIONS, cities: BH_CITIES },
  YE: { regions: YE_REGIONS, cities: YE_CITIES },
  JO: { regions: JO_REGIONS, cities: JO_CITIES },
  IQ: { regions: IQ_REGIONS, cities: IQ_CITIES },
  EG: { regions: EG_REGIONS, cities: EG_CITIES },
};

export function getRegionsForCountry(countryCode: string): Option[] {
  return COUNTRY_LOCATIONS[countryCode]?.regions ?? OMAN_REGIONS;
}
export function getCitiesForCountry(countryCode: string): Record<string, Option[]> {
  return COUNTRY_LOCATIONS[countryCode]?.cities ?? OMAN_CITIES;
}
