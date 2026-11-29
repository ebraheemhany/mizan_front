// lib/payroll/banks.ts
// The banks in Egypt (the Central Bank's register of 27 Jan 2026, plus KFH Egypt), for the
// employee's bank and the salary transfer file per bank. An employee's bank is free text
// (older ones were typed by hand), so matching goes by name and the usual short forms.

export type EgyptBank = {
  id: string;
  ar: string;
  en: string;
  /** Other ways people write it (short forms, older names). */
  aka?: string[];
};

export const EGYPT_BANKS: EgyptBank[] = [
  // Egyptian banks
  { id: 'nbe', ar: 'البنك الأهلي المصري', en: 'National Bank of Egypt', aka: ['NBE', 'الأهلي المصري', 'البنك الأهلي'] },
  { id: 'banque-misr', ar: 'بنك مصر', en: 'Banque Misr', aka: ['BM', 'Bank Misr'] },
  { id: 'cib', ar: 'البنك التجاري الدولي', en: 'Commercial International Bank (CIB)', aka: ['CIB', 'التجاري الدولي', 'سي آي بي'] },
  { id: 'hdb', ar: 'بنك التعمير والإسكان', en: 'Housing and Development Bank', aka: ['HDB', 'التعمير والاسكان'] },
  { id: 'banque-du-caire', ar: 'بنك القاهرة', en: 'Banque du Caire', aka: ['BDC', 'Bank of Cairo'] },
  { id: 'suez-canal', ar: 'بنك قناة السويس', en: 'Suez Canal Bank', aka: ['SCB'] },
  { id: 'aaib', ar: 'البنك العربي الأفريقي الدولي', en: 'Arab African International Bank', aka: ['AAIB', 'العربي الافريقي'] },
  { id: 'abe', ar: 'البنك الزراعي المصري', en: 'Agricultural Bank of Egypt', aka: ['ABE', 'البنك الزراعي', 'بنك التنمية والائتمان الزراعي'] },
  { id: 'ebe', ar: 'البنك المصري لتنمية الصادرات', en: 'Export Development Bank of Egypt', aka: ['EBE', 'EDBE', 'تنمية الصادرات'] },
  { id: 'aib', ar: 'المصرف العربي الدولي', en: 'Arab International Bank', aka: ['AIB'] },
  { id: 'faisal', ar: 'بنك فيصل الإسلامي المصري', en: 'Faisal Islamic Bank of Egypt', aka: ['Faisal', 'بنك فيصل', 'فيصل الإسلامي'] },
  { id: 'eal', ar: 'البنك العقاري المصري العربي', en: 'Egyptian Arab Land Bank', aka: ['EALB', 'البنك العقاري'] },
  { id: 'idb', ar: 'بنك التنمية الصناعية', en: 'Industrial Development Bank', aka: ['IDB'] },
  { id: 'ubeg', ar: 'المصرف المتحد', en: 'The United Bank', aka: ['United Bank', 'UB'] },
  { id: 'nxt', ar: 'بنك نكست', en: 'Bank NXT', aka: ['NXT', 'aiBANK', 'بنك الاستثمار العربي', 'Arab Investment Bank'] },
  { id: 'eg-bank', ar: 'البنك المصري الخليجي', en: 'Egyptian Gulf Bank (EG Bank)', aka: ['EG Bank', 'EGB', 'المصري الخليجي'] },
  { id: 'midbank', ar: 'ميد بنك', en: 'MIDBANK', aka: ['MID Bank', 'بنك مصر إيران', 'Misr Iran Development Bank'] },
  { id: 'onebank', ar: 'وان بنك', en: 'onebank', aka: ['one bank'] },
  // Foreign banks
  { id: 'alexbank', ar: 'بنك الإسكندرية', en: 'Alexbank', aka: ['Bank of Alexandria', 'البنك الاسكندرية'] },
  { id: 'adib', ar: 'مصرف أبوظبي الإسلامي', en: 'Abu Dhabi Islamic Bank (ADIB)', aka: ['ADIB', 'أبوظبي الإسلامي'] },
  { id: 'adcb', ar: 'بنك أبوظبي التجاري', en: 'Abu Dhabi Commercial Bank (ADCB)', aka: ['ADCB', 'أبوظبي التجاري'] },
  { id: 'mashreq', ar: 'بنك المشرق', en: 'Mashreq Bank', aka: ['Mashreq', 'المشرق'] },
  { id: 'citi', ar: 'سيتي بنك', en: 'Citibank', aka: ['Citi'] },
  { id: 'abk', ar: 'البنك الأهلي الكويتي', en: 'Al Ahli Bank of Kuwait (ABK)', aka: ['ABK', 'الأهلي الكويتي'] },
  { id: 'nbk', ar: 'بنك الكويت الوطني', en: 'National Bank of Kuwait (NBK)', aka: ['NBK', 'الكويت الوطني'] },
  { id: 'qnb', ar: 'بنك قطر الوطني', en: 'QNB Egypt', aka: ['QNB', 'QNB الأهلي', 'QNB Alahli', 'قطر الوطني الأهلي'] },
  { id: 'saib', ar: 'بنك الشركة المصرفية العربية الدولية', en: 'SAIB Bank', aka: ['SAIB', 'الشركة المصرفية العربية'] },
  { id: 'ca', ar: 'بنك كريدي أجريكول', en: 'Crédit Agricole Egypt', aka: ['Credit Agricole', 'كريدي اجريكول'] },
  { id: 'abc', ar: 'بنك المؤسسة العربية المصرفية', en: 'Bank ABC', aka: ['ABC', 'Blom', 'بلوم'] },
  { id: 'arab-bank', ar: 'البنك العربي', en: 'Arab Bank', aka: [] },
  { id: 'attijariwafa', ar: 'بنك التجاري وفا', en: 'Attijariwafa Bank', aka: ['Attijari', 'التجاري وفا', 'Barclays', 'باركليز'] },
  { id: 'enbd', ar: 'بنك الإمارات دبي الوطني', en: 'Emirates NBD', aka: ['ENBD', 'الإمارات دبي الوطني'] },
  { id: 'fab', ar: 'بنك أبوظبي الأول مصر', en: 'FABMISR', aka: ['FAB', 'First Abu Dhabi Bank', 'بنك أبوظبي الأول', 'Bank Audi', 'بنك عودة'] },
  { id: 'hsbc', ar: 'بنك إتش إس بي سي', en: 'HSBC Bank Egypt', aka: ['HSBC'] },
  { id: 'albaraka', ar: 'بنك البركة', en: 'Al Baraka Bank', aka: ['Al Baraka', 'البركة'] },
  { id: 'kfh', ar: 'بيت التمويل الكويتي', en: 'KFH Egypt', aka: ['KFH', 'Ahli United Bank', 'AUB', 'البنك الأهلي المتحد'] },
  // Banks under special legislation
  { id: 'nib', ar: 'بنك الاستثمار القومي', en: 'National Investment Bank', aka: ['NIB'] },
  { id: 'nasser', ar: 'بنك ناصر الاجتماعي', en: 'Nasser Social Bank', aka: ['بنك ناصر'] },
];

/** For comparing: lower case, Arabic letter forms unified, "bank" and "the" and spaces dropped. */
function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[ً-ْـ]/g, '') // harakat, tatweel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\b(bank|banque|of|the|egypt|s\.?a\.?e\.?)\b/g, '')
    .replace(/(^|\s)(بنك|البنك|مصرف|المصرف)(?=\s|$)/g, ' ')
    .replace(/(^|\s)ال/g, '$1')
    .replace(/[\s().\-–_/]+/g, '');
}

const INDEX: { key: string; bank: EgyptBank }[] = EGYPT_BANKS.flatMap((bank) =>
  [bank.ar, bank.en, ...(bank.aka ?? [])].map((name) => ({ key: normalize(name), bank })),
).filter((entry) => entry.key.length > 0);

/** The bank an employee's bank name means, or null (unknown or empty). */
export function matchBank(name: string | null | undefined): EgyptBank | null {
  if (!name?.trim()) return null;
  const key = normalize(name);
  if (!key) return null;
  return INDEX.find((entry) => entry.key === key)?.bank ?? null;
}

export const bankLabel = (bank: EgyptBank, locale: string) => (locale === 'en' ? bank.en : bank.ar);
