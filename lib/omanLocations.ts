export interface Option {
  value: string;
  label: string;
}

export const OMAN_REGIONS: Option[] = [
  { value: "muscat", label: "مسقط" },
  { value: "dhofar", label: "ظفار" },
  { value: "musandam", label: "مسندم" },
  { value: "buraimi", label: "البريمي" },
  { value: "dakhiliyah", label: "الداخلية" },
  { value: "north_batinah", label: "شمال الباطنة" },
  { value: "south_batinah", label: "جنوب الباطنة" },
  { value: "dhahirah", label: "الظاهرة" },
  { value: "south_sharqiyah", label: "جنوب الشرقية" },
  { value: "north_sharqiyah", label: "شمال الشرقية" },
  { value: "wusta", label: "الوسطى" },
];

export const OMAN_CITIES: Record<string, Option[]> = {
  muscat: [
    { value: "muscat_city", label: "مسقط" },
    { value: "muttrah", label: "مطرح" },
    { value: "bawshar", label: "بوشر" },
    { value: "seeb", label: "السيب" },
    { value: "amerat", label: "العامرات" },
    { value: "quriyat", label: "قريات" },
  ],
  dhofar: [
    { value: "salalah", label: "صلالة" },
    { value: "taqah", label: "طاقة" },
    { value: "mirbat", label: "مرباط" },
    { value: "thumrait", label: "ثمريت" },
    { value: "sadah", label: "صحلنوت" },
  ],
  musandam: [
    { value: "khasab", label: "خصب" },
    { value: "bukha", label: "بخا" },
    { value: "dibba", label: "دبا" },
  ],
  buraimi: [
    { value: "buraimi_city", label: "البريمي" },
    { value: "mahdah", label: "محضة" },
    { value: "sunaynah", label: "السنينة" },
  ],
  dakhiliyah: [
    { value: "nizwa", label: "نزوى" },
    { value: "bahla", label: "بهلاء" },
    { value: "samail", label: "سمائل" },
    { value: "adam", label: "أدم" },
    { value: "hamra", label: "الحمراء" },
    { value: "manah", label: "منح" },
    { value: "izki", label: "إزكي" },
  ],
  north_batinah: [
    { value: "sohar", label: "صحار" },
    { value: "shinas", label: "شناص" },
    { value: "liwa", label: "لوى" },
    { value: "saham", label: "صحم" },
    { value: "khaburah", label: "الخابورة" },
  ],
  south_batinah: [
    { value: "rustaq", label: "الرستاق" },
    { value: "awabi", label: "العوابي" },
    { value: "nakhal", label: "نخل" },
    { value: "wadi_maawil", label: "وادي المعاول" },
    { value: "barka", label: "بركاء" },
    { value: "masnaah", label: "المصنعة" },
  ],
  dhahirah: [
    { value: "ibri", label: "عبري" },
    { value: "yanqul", label: "ينقل" },
    { value: "dank", label: "ضنك" },
  ],
  south_sharqiyah: [
    { value: "sur", label: "صور" },
    { value: "jalan_bani_bu_ali", label: "جعلان بني بو علي" },
    { value: "jalan_bani_bu_hassan", label: "جعلان بني بو حسن" },
    { value: "kamil_wafi", label: "الكامل والوافي" },
    { value: "masirah", label: "مصيرة" },
  ],
  north_sharqiyah: [
    { value: "ibra", label: "إبراء" },
    { value: "mudhaibi", label: "المضيبي" },
    { value: "bidiyah", label: "بدية" },
    { value: "qabil", label: "القابل" },
    { value: "wadi_bani_khalid", label: "وادي بني خالد" },
  ],
  wusta: [
    { value: "haima", label: "هيماء" },
    { value: "mahout", label: "محوت" },
    { value: "duqm", label: "الدقم" },
    { value: "jazer", label: "الجازر" },
  ],
};
