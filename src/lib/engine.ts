/* محرك الجسر — حسابات حقيقية: الكلفة الأرضية، مؤشر المخاطر، تقييم الموردين، محاكي التأخير */

export const EGP_PER_USD = 48.5;
export const CAPITAL_RATE = 0.14; // تكلفة تمويل رأس المال السنوية
export const MARGIN_PCT = 0.12; // هامش البيع المتوقع
export const RETURN_PCT = 0.035; // نسبة المرتجعات/العيوب — تقرير DHL

export type Mode = "sea" | "air" | "rail" | "road";

export type CostLayer = {
  key: string;
  labelAr: string;
  value: number;
  surprise: boolean;
  noteAr: string;
};

export type LaneLike = {
  mode: Mode | string;
  pricePerCbm: number;
  pricePerKg: number;
  customsDelayDays: number;
  demurragePerDay: number;
  freeTimeDays: number;
  currencyRisk: number;
  policyRisk: number;
  weatherRisk: number;
  conflictRisk: number;
  reliabilityPct: number;
};

export type LandedInput = {
  unitPriceUsd: number;
  qty: number;
  totalWeightKg: number;
  totalCbm: number;
  dutyPct: number;
  vatPct: number;
  incoterm: string; // EXW | FOB | CFR | CIF | DAP
  lane: LaneLike;
  inspectionUsd?: number;
  docsUsd?: number;
};

const cl = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

export function freightCost(lane: LaneLike, cbm: number, kg: number) {
  if (lane.mode === "air") return Math.max(kg * lane.pricePerKg, cbm * lane.pricePerCbm * 0.35);
  if (lane.mode === "road") return Math.max(kg * lane.pricePerKg, cbm * lane.pricePerCbm * 0.8);
  return Math.max(kg * lane.pricePerKg, cbm * lane.pricePerCbm);
}

/** الكلفة الأرضية: من سعر المصنع حتى باب المستودع */
export function landedCost(input: LandedInput) {
  const { unitPriceUsd, qty, totalWeightKg, totalCbm, dutyPct, vatPct, incoterm, lane } = input;
  const goods = unitPriceUsd * qty;
  const buyerPaysFreight = !/CIF|CFR|CIP|DAP/i.test(incoterm);
  const freight = buyerPaysFreight ? freightCost(lane, totalCbm, totalWeightKg) : 0;
  const cifBase = goods + freight;
  const insurance = /CIF|CIP/i.test(incoterm) ? 0 : cifBase * 0.0035;
  const cif = cifBase + insurance;
  const duty = (cif * dutyPct) / 100;
  const clearing = Math.max(180, cif * 0.012);
  const inland = Math.max(90, totalCbm * 46 + 110);
  const vatBase = cif + duty + clearing;
  const vat = (vatBase * vatPct) / 100;
  const inspection = input.inspectionUsd ?? 0;
  const docs = input.docsUsd ?? 0;
  const capitalDays = 45;
  const capital = ((cif + duty + vat) * CAPITAL_RATE * capitalDays) / 365;
  const delayDays = lane.customsDelayDays;
  const surpriseStorage = delayDays * lane.demurragePerDay * 0.7;
  const surpriseDoc = cif * 0.004 + (lane.mode === "sea" ? 145 : 60);

  const layers: CostLayer[] = [
    { key: "goods", labelAr: "سعر البضاعة عند المصنع", value: goods, surprise: false, noteAr: `${qty.toLocaleString("en-US")} × $${unitPriceUsd.toFixed(2)}` },
    { key: "freight", labelAr: "الشحن الدولي", value: freight, surprise: false, noteAr: buyerPaysFreight ? `مسار ${lane.mode} — يدفع المشتري بحسب ${incoterm}` : `مشمول في ${incoterm}` },
    { key: "insurance", labelAr: "التأمين البحري", value: insurance, surprise: false, noteAr: insurance === 0 ? `مشمول في ${incoterm}` : "0.35٪ من قيمة الشحنة" },
    { key: "duty", labelAr: "رسوم جمركية", value: duty, surprise: false, noteAr: `${dutyPct}٪ على القيمة الجمركية` },
    { key: "clearing", labelAr: "تخليص ومناولة الميناء", value: clearing, surprise: false, noteAr: "أتعاب المخلص + رسوم الرصيف والتفريغ" },
    { key: "inland", labelAr: "نقل داخلي حتى المستودع", value: inland, surprise: false, noteAr: "شاحنة من الميناء إلى القاهرة" },
    { key: "vat", labelAr: "ضريبة القيمة المضافة", value: vat, surprise: false, noteAr: `${vatPct}٪ على (القيمة + الرسوم + التخليص)` },
    { key: "inspection", labelAr: "فحص وتوثيق", value: inspection + docs, surprise: true, noteAr: "فحص قبل الشحن + شهادات المنشأ والمطابقة" },
    { key: "capital", labelAr: "تكلفة رأس المال (45 يوماً)", value: capital, surprise: false, noteAr: `تمويل ${Math.round(CAPITAL_RATE * 100)}٪ سنوياً` },
    { key: "surprise", labelAr: "تخزين وتأخير متوقع", value: surpriseStorage, surprise: true, noteAr: `${delayDays.toFixed(1)} يوم تأخير جمركي متوقع` },
    { key: "surpriseDoc", labelAr: "تصحيح بيان ورسوم غير معلنة", value: surpriseDoc, surprise: true, noteAr: "تصحيح وصف السلعة ورسوم جانبية تاريخية" },
  ];

  const total = layers.reduce((s, l) => s + l.value, 0);
  const surprise = layers.filter((l) => l.surprise).reduce((s, l) => s + l.value, 0);
  const sellPrice = goods * (1 + MARGIN_PCT) * (1 + RETURN_PCT);

  return {
    layers,
    total,
    perUnit: qty > 0 ? total / qty : 0,
    surprise,
    surprisePct: total > 0 ? (surprise / total) * 100 : 0,
    sellPrice,
    netPerUnit: qty > 0 ? sellPrice / qty - total / qty : 0,
    egp: total * EGP_PER_USD,
    goodsPct: total > 0 ? (goods / total) * 100 : 0,
  };
}

/** ماذا لو تأخرت؟ — تكلفة التأخير بيوم واحد */
export function delayCost(days: number, lane: LaneLike, valueUsd: number, qty: number, unitPrice: number) {
  const beyondFree = Math.max(0, days - lane.freeTimeDays);
  const demurrage = beyondFree * lane.demurragePerDay;
  const detention = beyondFree * 46;
  const storage = days * 38;
  const capital = (valueUsd * CAPITAL_RATE * days) / 365;
  const lostSales = valueUsd * MARGIN_PCT * Math.min(1, days / 75);
  const returnRisk = valueUsd * RETURN_PCT * Math.min(1, days / 90);
  const total = demurrage + detention + storage + capital + lostSales + returnRisk;
  return {
    demurrage,
    detention,
    storage,
    capital,
    lostSales,
    returnRisk,
    total,
    perUnit: qty > 0 ? total / qty : 0,
    pctOfGoods: valueUsd > 0 ? (total / valueUsd) * 100 : 0,
    breach: days > lane.freeTimeDays + 3,
    unitPrice,
  };
}

/** مؤشر مخاطر المسار — خمسة مكونات */
export function routeRiskIndex(lane: LaneLike & { reliabilityPct: number }) {
  const components = [
    { key: "customs", labelAr: "تأخير جمركي", weight: 0.3, value: cl((lane.customsDelayDays / 6) * 100, 0, 100), raw: `${lane.customsDelayDays} يوم` },
    { key: "policy", labelAr: "سياسات وقيود استيراد", weight: 0.2, value: lane.policyRisk * 20, raw: `${lane.policyRisk}/5` },
    { key: "currency", labelAr: "تقلب العملة", weight: 0.2, value: lane.currencyRisk * 20, raw: `${lane.currencyRisk}/5` },
    { key: "conflict", labelAr: "نزاع ومسار بحري", weight: 0.15, value: lane.conflictRisk * 20, raw: `${lane.conflictRisk}/5` },
    { key: "weather", labelAr: "طقس وموسم أعاصير", weight: 0.15, value: lane.weatherRisk * 20, raw: `${lane.weatherRisk}/5` },
  ];
  const score = components.reduce((s, c) => s + c.value * c.weight, 0);
  const band = score < 25 ? "منخفض" : score < 42 ? "متوسط" : score < 60 ? "مرتفع" : "حرج";
  const onTime = lane.reliabilityPct;
  return { components, score, band, onTime, adjustedDays: lane.customsDelayDays };
}

/** مطابق رمز النظام المنسق بالكلمات المفتاحية */
export type HsRow = {
  code: string;
  headingAr: string;
  descriptionAr: string;
  dutyPct: number;
  vatPct: number;
  restricted: boolean;
  noteAr: string | null;
};

const CHAPTER_HINTS: { re: RegExp; code: string }[] = [
  { re: /سماع|سماعة|صوت|سماعات|بلوتوث|ايربود|aud/i, code: "8518.30" },
  { re: /هاتف|موبايل|جوال|ذكي|smartphone|phone/i, code: "8517.13" },
  { re: /تيشيرت|قميص|قطن|ملابس|garment|cotton/i, code: "6109.10" },
  { re: /خلاط|مطبخ|جهاز كهرب|blend|appliance/i, code: "8509.40" },
  { re: /علب|تغليف|كرتون|مقو|صندوق|box|carton/i, code: "4819.10" },
  { re: /زجاج|قارورة|بلاستيك|بت|bottle|pet/i, code: "3923.30" },
  { re: /اضاءة|إنارة|لمب|مصباح|led|light/i, code: "9405.40" },
  { re: /تجميل|عناية|شامبو|غسول|مستحضر|cosmetic|care/i, code: "3304.99" },
];

export function matchHs(query: string, rows: HsRow[], products?: { hsCode: string; keywordsAr: string; keywordsEn: string }[]) {
  const q = query.trim().toLowerCase();
  if (!q) return null;
  if (products) {
    for (const p of products) {
      const all = `${p.keywordsAr} ${p.keywordsEn}`.split(/[,،]/).map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (all.some((k) => k.length > 2 && (q.includes(k) || k.includes(q)))) {
        const row = rows.find((r) => r.code === p.hsCode);
        if (row) return { row, how: "مطابقة منتج مسجّل", confidence: 96 };
      }
    }
  }
  for (const h of CHAPTER_HINTS) if (h.re.test(q)) {
    const row = rows.find((r) => r.code === h.code);
    if (row) return { row, how: "مطابقة بالكلمات المفتاحية للفصل", confidence: 82 };
  }
  for (const r of rows) {
    if (`${r.headingAr} ${r.descriptionAr}`.includes(q.slice(0, 5)) && q.length > 4)
      return { row: r, how: "مطابقة نصية جزئية", confidence: 61 };
  }
  return null;
}

/** تقييم مرشّح: مطابقة التصنيف + التحقق + السعر + التوريد + المخزون */
export type SupplierLike = {
  id: number;
  categoryAr: string;
  verified: boolean;
  responseRate: number;
  onTimePct: number;
  qualityPct: number;
  moq: number;
  leadTimeDays: number;
  priceFactor: number;
  rating: number;
  reviews: number;
  exportPct: number;
  countryCode: string;
};

const CATEGORY_AFFINITY: Record<string, string[]> = {
  "إلكترونيات استهلاكية": ["قطع إلكترونية", "أجهزة منزلية", "إلكترونيات استهلاكية"],
  "ملابس ومنسوجات": ["ملابس ومنسوجات", "تعبئة ومواد تغليف"],
  "أجهزة منزلية": ["إلكترونيات استهلاكية", "أجهزة منزلية"],
  "تعبئة ومواد تغليف": ["تعبئة ومواد تغليف", "ورق ومنتجات ورقية"],
  "عناية شخصية": ["عناية شخصية", "إلكترونيات استهلاكية"],
};

export function scoreSupplier(s: SupplierLike, productCategory: string, qty: number, priceFactorMin: number) {
  const aff = CATEGORY_AFFINITY[productCategory] ?? [productCategory];
  const categoryFit = s.categoryAr === productCategory ? 100 : aff.includes(s.categoryAr) ? 62 : 18;
  const verify = s.verified ? 92 + Math.min(8, s.exportPct / 12) : 38;
  const price = cl((priceFactorMin / s.priceFactor) * 100, 20, 100);
  const delivery = cl(104 - s.leadTimeDays * 1.7, 10, 100);
  const moqFit = qty >= s.moq ? 100 : cl((qty / Math.max(1, s.moq)) * 100, 15, 100);
  const reliability = s.responseRate * 0.3 + s.onTimePct * 0.4 + s.qualityPct * 0.3;
  const reputation = cl((s.rating / 5) * 70 + Math.min(30, Math.log10(s.reviews + 1) * 12), 0, 100);

  const parts = [
    { key: "category", labelAr: "مطابقة التصنيف", value: categoryFit, weight: 0.24 },
    { key: "verify", labelAr: "التحقق والتوثيق", value: verify, weight: 0.18 },
    { key: "price", labelAr: "تنافسية السعر", value: price, weight: 0.2 },
    { key: "delivery", labelAr: "سرعة التوريد", value: delivery, weight: 0.13 },
    { key: "moq", labelAr: "ملاءمة الحد الأدنى", value: moqFit, weight: 0.1 },
    { key: "reliability", labelAr: "الالتزام والجودة", value: reliability, weight: 0.15 },
  ];
  const total = parts.reduce((s2, p) => s2 + p.value * p.weight, 0);
  return { total, parts, reputation };
}

/** أفضل 3 عبارات لحالة تفاوضية */
export function rankPhrases<T extends { categoryAr: string; situationAr: string; useWhenAr: string; ar: string }>(
  list: T[],
  situation: string,
  k = 3,
) {
  const q = situation.trim();
  if (!q) return list.slice(0, k).map((p) => ({ p, score: 0 }));
  const tokens = q.split(/[\s،,.؟?]+/).filter((t) => t.length > 2);
  const scored = list.map((p) => {
    const hay = `${p.categoryAr} ${p.situationAr} ${p.useWhenAr} ${p.ar}`;
    let score = 0;
    for (const t of tokens) if (hay.includes(t)) score += 1;
    return { p, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, k);
}

export const usd = (n: number, digits = 0) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const num = (n: number, digits = 0) =>
  n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const egp = (n: number) => num(Math.round(n * EGP_PER_USD)) + " ج.م";

export const modeAr: Record<Mode, string> = { sea: "بحر", air: "جواز", rail: "برّي/سكة", road: "برّي/شاحنات" };
