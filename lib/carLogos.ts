// Logos sourced from the open "car-logos-dataset" (github.com/filippofilip95/car-logos-dataset,
// MIT licensed — logo images themselves remain the property of their respective
// manufacturers, used here for identification only). Coverage of the ~387-logo
// dataset isn't independently verified brand-by-brand, so every usage of this
// must fall back gracefully (see badgeColorFor/badgeLetterFor in carData.ts)
// if an image fails to load — that fallback is what makes attempting full
// coverage here safe even where a slug guess turns out wrong.
const LOGO_BASE = "https://raw.githubusercontent.com/filippofilip95/car-logos-dataset/master/logos/optimized";
// The dataset ships a few brands separately under /local-logos (confirmed: Cupra, Jetour, Omoda, SEV).
const LOCAL_LOGO_BASE = "https://raw.githubusercontent.com/filippofilip95/car-logos-dataset/master/local-logos";

const MAKE_TO_SLUG: Record<string, string> = {
  "تويوتا": "toyota",
  "هوندا": "honda",
  "نيسان": "nissan",
  "مازدا": "mazda",
  "ميتسوبيشي": "mitsubishi",
  "سوزوكي": "suzuki",
  "سوبارو": "subaru",
  "لكزس": "lexus",
  "إنفينيتي": "infiniti",
  "أكورا": "acura",
  "إيسوزو": "isuzu",
  "دايهاتسو": "daihatsu",
  "هيونداي": "hyundai",
  "كيا": "kia",
  "جينيسيس": "genesis",
  "سانج يونج": "ssangyong",
  "دايو": "daewoo",
  "فورد": "ford",
  "شيفروليه": "chevrolet",
  "جي إم سي": "gmc",
  "كرايسلر": "chrysler",
  "دودج": "dodge",
  "جيب": "jeep",
  "رام": "ram",
  "كاديلاك": "cadillac",
  "بويك": "buick",
  "لينكولن": "lincoln",
  "تسلا": "tesla",
  "ريفيان": "rivian",
  "لوسيد": "lucid",
  "بي إم دبليو": "bmw",
  "مرسيدس-بنز": "mercedes-benz",
  "أودي": "audi",
  "فولكس واجن": "volkswagen",
  "بورش": "porsche",
  "أوبل": "opel",
  "ميني": "mini",
  "سمارت": "smart",
  "بيجو": "peugeot",
  "رينو": "renault",
  "سيتروين": "citroen",
  "دي إس": "ds",
  "فيات": "fiat",
  "ألفا روميو": "alfa-romeo",
  "لانشيا": "lancia",
  "مازيراتي": "maserati",
  "فيراري": "ferrari",
  "لامبورجيني": "lamborghini",
  "فولفو": "volvo",
  "ساب": "saab",
  "بولستار": "polestar",
  "لاند روفر": "land-rover",
  "جاكوار": "jaguar",
  "بنتلي": "bentley",
  "رولز رويس": "rolls-royce",
  "أستون مارتن": "aston-martin",
  "مكلارين": "mclaren",
  "بوجاتي": "bugatti",
  "سيات": "seat",
  "سكودا": "skoda",
  "لادا": "lada",
  "جريت وول": "great-wall",
  "هافال": "haval",
  "جيلي": "geely",
  "بي واي دي": "byd",
  "شيري": "chery",
  "إم جي": "mg",
  "تشانجان": "changan",
  "جاك": "jac",
  "جي إيه سي": "gac",
  "دونج فنج": "dongfeng",
  "فوتون": "foton",
  "ماكسوس": "maxus",
  "بروتون": "proton",
  "بيروداو": "perodua",
  "تاتا": "tata",
  "ماهيندرا": "mahindra",
};

// Brands confirmed to live in the dataset's separate /local-logos folder.
const LOCAL_LOGO_SLUGS: Record<string, string> = {
  "كوبرا": "cupra",
  "جيتور": "jetour",
  "أومودا": "omoda",
};

export function logoUrlFor(makeName: string): string | undefined {
  if (LOCAL_LOGO_SLUGS[makeName]) {
    return `${LOCAL_LOGO_BASE}/${LOCAL_LOGO_SLUGS[makeName]}.png`;
  }
  const slug = MAKE_TO_SLUG[makeName];
  return slug ? `${LOGO_BASE}/${slug}.png` : undefined;
}
