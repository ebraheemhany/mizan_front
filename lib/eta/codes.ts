// lib/eta/codes.ts
// What the e-invoicing (ETA) forms offer: the common unit codes (from ETA's unit table,
// https://sdk.invoicing.eta.gov.eg/codes/unit-types/; note metre is "M", there is no MTR),
// Egypt's governorates, and the activity codes (loaded when needed: 435 of them).

export const ETA_UNITS = [
  'EA',
  'C62',
  'KGM',
  'GRM',
  'TNE',
  'LTR',
  'MLT',
  'M',
  'CMT',
  'MTK',
  'MTQ',
  'MIN',
  'HUR',
  'DAY',
  'WEE',
  'MON',
  'ANN',
  'BOX',
  'PK',
  'CT',
  'SET',
  'PR',
  'DZN',
  'JOB',
] as const;
export type EtaUnit = (typeof ETA_UNITS)[number];

export const GOVERNORATES_AR = [
  'القاهرة',
  'الجيزة',
  'الإسكندرية',
  'القليوبية',
  'الشرقية',
  'الدقهلية',
  'الغربية',
  'المنوفية',
  'البحيرة',
  'كفر الشيخ',
  'دمياط',
  'بورسعيد',
  'الإسماعيلية',
  'السويس',
  'شمال سيناء',
  'جنوب سيناء',
  'الفيوم',
  'بني سويف',
  'المنيا',
  'أسيوط',
  'سوهاج',
  'قنا',
  'الأقصر',
  'أسوان',
  'البحر الأحمر',
  'الوادي الجديد',
  'مطروح',
];

export type ActivityCode = { code: string; ar: string; en: string };

/** ETA's activity codes (taxpayerActivityCode), loaded on demand. */
export async function loadActivityCodes(): Promise<ActivityCode[]> {
  return (await import('./activity-codes.json')).default as ActivityCode[];
}
