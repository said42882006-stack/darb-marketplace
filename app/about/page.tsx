import { CATEGORIES } from "@/lib/constants";
import { CATEGORY_ICONS } from "@/lib/categoryIcons";
import {
  MessageCircle, ShieldCheck, Gift, Search, MapPin, Star, Zap,
} from "lucide-react";

const CATEGORY_BLURBS: Record<string, string> = {
  real_estate: "من الشقق العائلية إلى الفلل الفاخرة — للإيجار أو للبيع، بضغطة واحدة.",
  land: "أراضٍ سكنية وتجارية وزراعية وصناعية، للإيجار أو التملّك، بمواصفات واضحة قبل ما تزور الموقع.",
  chalets: "هروب سريع من صخب المدينة — شاليهات بمسابح خاصة ومرافق كاملة لعطلتك القادمة.",
  resorts: "منتجعات بإطلالات ساحرة وخطط إقامة متعددة، من إقامة فقط إلى إقامة كاملة.",
  hotels: "غرف وأجنحة بتصنيفات نجوم واضحة، تحجزها مباشرة من صاحب العرض.",
  cars: "آلاف السيارات للإيجار أو للبيع، بحث دقيق بالماركة والموديل وسنة الصنع.",
  bikes: "دراجات هوائية ونارية لكل الأذواق والاحتياجات، إيجارًا أو تملّكًا.",
  boats: "قوارب صيد ونزهة ويخوت — إيجارًا أو بيعًا، استمتع بالبحر العُماني بالطريقة اللي تناسبك.",
  mandoob: "توصيل ومشاوير داخل مدينتك أو بين المدن، بجدول أوقات ومناطق خدمة واضحة.",
  transport: "شاحنات ونقل عام لبضائعك وأغراضك، بسعة حمولة تناسب احتياجك.",
  cranes: "سطحات ورافعات نقل سيارات، جاهزة وقت الحاجة أينما كنت.",
  heavy_equipment: "حفارات ولودرات ورافعات شوكية ومعدات إنشائية، للإيجار أو للبيع.",
  caravan: "كرفانات بأحجام مختلفة لرحلاتك ومغامراتك — إيجارًا أو تملّكًا.",
  shop: "افتح محلك الخاص واعرض منتجاتك بصفحة شبيهة بانستقرام، بكل التفاصيل تحت كل منتج.",
  other: "أي شيء آخر يستحق إعلانًا — قسم مفتوح لكل ما لا يقع ضمن الفئات الأخرى.",
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-14 flex flex-col gap-14">
      {/* Hero */}
      <div className="text-center flex flex-col gap-4">
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-navy">
          شامل — كل ما تحتاج تأجيره أو تنقله، في مكان واحد
        </h1>
        <p className="text-base leading-relaxed text-muted max-w-2xl mx-auto">
          منصة إعلانات مبوّبة عُمانية بحتة، صُممت لتجمع كل شيء يُؤجَّر أو يُباع أو يُنقَل في السلطنة تحت سقف واحد —
          من شقة لإجازة نهاية الأسبوع إلى سيارة تبيعها أو رافعة تنقذك بموقف طارئ. بلا وسيط، بلا عمولة على صفقتك،
          وبلا تعقيد.
        </p>
      </div>

      {/* Why شامل */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-line bg-white p-5 flex flex-col gap-2 text-center items-center">
          <Gift className="w-7 h-7 text-teal" />
          <h3 className="font-bold text-navy">ابدأ مجانًا</h3>
          <p className="text-xs text-muted leading-relaxed">٣ إعلانات مجانية عند التسجيل، بدون أي بطاقة دفع.</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5 flex flex-col gap-2 text-center items-center">
          <MessageCircle className="w-7 h-7 text-teal" />
          <h3 className="font-bold text-navy">تواصل مباشر</h3>
          <p className="text-xs text-muted leading-relaxed">اتصال أو واتساب أو محادثة داخل المنصة — أنت تتحكم بالتفاصيل.</p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-5 flex flex-col gap-2 text-center items-center">
          <ShieldCheck className="w-7 h-7 text-teal" />
          <h3 className="font-bold text-navy">صفقتك ملكك</h3>
          <p className="text-xs text-muted leading-relaxed">لا عمولة على الحجز أو الإيجار أو البيع — ندعم النشر فقط، مو معاملتك.</p>
        </div>
      </div>

      {/* Categories */}
      <div className="flex flex-col gap-5">
        <div className="text-center">
          <h2 className="text-2xl font-display font-bold text-navy mb-2">١٥ قسمًا، كل شيء تحت سقف واحد</h2>
          <p className="text-sm text-muted">من العقارات إلى المعدات الثقيلة — تصفّح، قارن، وتواصل مباشرة</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {CATEGORIES.map((c) => {
            const Icon = CATEGORY_ICONS[c.id];
            return (
              <div key={c.id} className="rounded-xl border border-line bg-white p-4 flex items-start gap-3">
                <div className="shrink-0 w-10 h-10 rounded-lg bg-sand flex items-center justify-center">
                  <Icon className="w-5 h-5 text-teal" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="font-bold text-navy text-sm">{c.label}</h3>
                  <p className="text-xs text-muted leading-relaxed mt-0.5">{CATEGORY_BLURBS[c.id]}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* How it works */}
      <div className="flex flex-col gap-5">
        <h2 className="text-2xl font-display font-bold text-navy text-center">كيف تشتغل المنصة؟</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {[
            { icon: Search, title: "ابحث وفلتر", desc: "بحث ذكي وفلاتر تفصيلية لكل قسم — غرف، سنة الصنع، منطقة، وأكثر." },
            { icon: MapPin, title: "حدد الموقع", desc: "خرائط تفاعلية تحدد المكان بدقة، مع بحث عن العنوان مباشرة." },
            { icon: MessageCircle, title: "تواصل فورًا", desc: "اتصال، واتساب، أو محادثة نصية وصوتية داخل المنصة نفسها." },
            { icon: Star, title: "قيّم وشارك", desc: "شارك رابط الإعلان بمعاينة كاملة، أو أضفه لإعلاناتك المميزة." },
          ].map((s) => (
            <div key={s.title} className="flex flex-col items-center text-center gap-2">
              <div className="w-12 h-12 rounded-full bg-teal/10 flex items-center justify-center">
                <s.icon className="w-6 h-6 text-teal" />
              </div>
              <h3 className="font-bold text-navy text-sm">{s.title}</h3>
              <p className="text-xs text-muted leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Plans teaser */}
      <div className="rounded-2xl bg-navy text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Zap className="w-8 h-8 text-amber shrink-0" />
          <div>
            <h3 className="font-bold text-lg">تجاوزت إعلاناتك المجانية؟</h3>
            <p className="text-sm text-white/75">باقات نشر مرنة تبدأ من ٢ ر.ع. شهريًا — نشر غير محدود طوال الاشتراك.</p>
          </div>
        </div>
        <a
          href="/pricing"
          className="shrink-0 rounded-xl px-6 py-3 font-bold bg-teal text-white hover:bg-teal-deep transition-colors"
        >
          عرض الباقات
        </a>
      </div>

      <p className="text-sm text-muted text-center">
        لأي استفسار أو ملاحظة، يسعدنا تواصلك معنا عبر{" "}
        <a href="/contact" className="text-teal font-bold underline">صفحة التواصل</a>.
      </p>
    </div>
  );
}
