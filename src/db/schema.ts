import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  doublePrecision,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

/** الموردون / المصنعون */
export const suppliers = pgTable("suppliers", {
  id: serial("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en").notNull(),
  countryCode: varchar("country_code", { length: 2 }).notNull(),
  countryAr: text("country_ar").notNull(),
  cityAr: text("city_ar").notNull(),
  gateAr: text("gate_ar").notNull(), // الميناء / المطار الأقرب
  categoryAr: text("category_ar").notNull(),
  verified: boolean("verified").notNull().default(false),
  auditAr: text("audit_ar"), // آخر فحص ميداني
  responseRate: integer("response_rate").notNull(), // %
  onTimePct: integer("on_time_pct").notNull(), // %
  qualityPct: integer("quality_pct").notNull(), // نسب الطلبات بلا عيوب
  moq: integer("moq").notNull(),
  leadTimeDays: integer("lead_time_days").notNull(),
  incotermsAr: text("incoterms_ar").notNull(),
  paymentAr: text("payment_ar").notNull(),
  rating: doublePrecision("rating").notNull(),
  reviews: integer("reviews").notNull(),
  since: integer("since").notNull(),
  priceFactor: doublePrecision("price_factor").notNull(), // معامل السعر مقابل السعر المرجعي
  exportPct: integer("export_pct").notNull(),
  tagsAr: text("tags_ar").notNull(), // مفصولة بفواصل
});

/** المنتجات المستهدفة مع رمز النظام المنسق */
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  titleAr: text("title_ar").notNull(),
  titleEn: text("title_en").notNull(),
  keywordsAr: text("keywords_ar").notNull(),
  keywordsEn: text("keywords_en").notNull(),
  hsCode: varchar("hs_code", { length: 10 }).notNull(),
  categoryAr: text("category_ar").notNull(),
  unitAr: text("unit_ar").notNull(),
  refPriceUsd: doublePrecision("ref_price_usd").notNull(),
  weightKg: doublePrecision("weight_kg").notNull(),
  cbm: doublePrecision("cbm").notNull(),
});

/** جداول التعريفة (النظام المنسق) */
export const hsCodes = pgTable("hs_codes", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 10 }).notNull(),
  headingAr: text("heading_ar").notNull(),
  descriptionAr: text("description_ar").notNull(),
  dutyPct: doublePrecision("duty_pct").notNull(),
  vatPct: doublePrecision("vat_pct").notNull(),
  restricted: boolean("restricted").notNull().default(false),
  noteAr: text("note_ar"),
});

/** مسارات الشحن */
export const lanes = pgTable("lanes", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 16 }).notNull(),
  originCityAr: text("origin_city_ar").notNull(),
  originCountryAr: text("origin_country_ar").notNull(),
  originGateAr: text("origin_gate_ar").notNull(),
  destCityAr: text("dest_city_ar").notNull(),
  destCountryAr: text("dest_country_ar").notNull(),
  destGateAr: text("dest_gate_ar").notNull(),
  mode: varchar("mode", { length: 8 }).notNull(), // sea | air | rail | road
  carrierAr: text("carrier_ar").notNull(),
  transitDays: integer("transit_days").notNull(),
  frequencyPerWeek: integer("frequency_per_week").notNull(),
  pricePerCbm: doublePrecision("price_per_cbm").notNull(),
  pricePerKg: doublePrecision("price_per_kg").notNull(),
  co2PerTonne: doublePrecision("co2_per_tonne").notNull(),
  reliabilityPct: integer("reliability_pct").notNull(),
  customsDelayDays: doublePrecision("customs_delay_days").notNull(),
  currencyRisk: integer("currency_risk").notNull(),
  policyRisk: integer("policy_risk").notNull(),
  weatherRisk: integer("weather_risk").notNull(),
  conflictRisk: integer("conflict_risk").notNull(),
  freeTimeDays: integer("free_time_days").notNull(),
  demurragePerDay: doublePrecision("demurrage_per_day").notNull(), // $/يوم بعد المهلة
  noteAr: text("note_ar").notNull(),
});

/** طلبات عروض الأسعار الموحّدة */
export const rfqs = pgTable("rfqs", {
  id: serial("id").primaryKey(),
  ref: varchar("ref", { length: 16 }).notNull(),
  productTitleAr: text("product_title_ar").notNull(),
  hsCode: varchar("hs_code", { length: 10 }).notNull(),
  qty: doublePrecision("qty").notNull(),
  unitAr: text("unit_ar").notNull(),
  destCountryAr: text("dest_country_ar").notNull(),
  incoterm: varchar("incoterm", { length: 6 }).notNull(),
  statusAr: text("status_ar").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/** عروض الأسعار الواردة من الموردين */
export const quotes = pgTable("quotes", {
  id: serial("id").primaryKey(),
  rfqId: integer("rfq_id").notNull(),
  supplierId: integer("supplier_id").notNull(),
  priceUsd: doublePrecision("price_usd").notNull(),
  moq: integer("moq").notNull(),
  leadTimeDays: integer("lead_time_days").notNull(),
  incoterm: varchar("incoterm", { length: 6 }).notNull(),
  sampleDays: integer("sample_days").notNull(),
  noteAr: text("note_ar").notNull(),
});

/** الشحنات الجارية */
export const shipments = pgTable("shipments", {
  id: serial("id").primaryKey(),
  ref: varchar("ref", { length: 20 }).notNull(),
  supplierId: integer("supplier_id").notNull(),
  laneId: integer("lane_id").notNull(),
  productTitleAr: text("product_title_ar").notNull(),
  hsCode: varchar("hs_code", { length: 10 }).notNull(),
  qty: doublePrecision("qty").notNull(),
  unitAr: text("unit_ar").notNull(),
  valueUsd: doublePrecision("value_usd").notNull(),
  incoterm: varchar("incoterm", { length: 6 }).notNull(),
  etd: timestamp("etd").notNull(),
  eta: timestamp("eta").notNull(),
  statusAr: text("status_ar").notNull(),
  currentStep: integer("current_step").notNull(),
  co2Tonne: doublePrecision("co2_tonne").notNull(),
  delayDays: integer("delay_days").notNull().default(0),
});

export const shipmentSteps = pgTable("shipment_steps", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").notNull(),
  idx: integer("idx").notNull(),
  labelAr: text("label_ar").notNull(),
  locationAr: text("location_ar").notNull(),
  code: varchar("code", { length: 8 }).notNull(),
  at: timestamp("at"),
  done: boolean("done").notNull().default(false),
});

export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  shipmentId: integer("shipment_id").notNull(),
  typeAr: text("type_ar").notNull(),
  numberAr: text("number_ar"),
  issuerAr: text("issuer_ar"),
  statusAr: varchar("status_ar", { length: 12 }).notNull(), // valid | pending | expiring | missing
  expiry: timestamp("expiry"),
  mandatory: boolean("mandatory").notNull().default(true),
  feeUsd: doublePrecision("fee_usd").notNull().default(0),
});

/** بنك العبارات التفاوضية */
export const phrases = pgTable("phrases", {
  id: serial("id").primaryKey(),
  categoryAr: text("category_ar").notNull(),
  situationAr: text("situation_ar").notNull(),
  ar: text("ar").notNull(),
  en: text("en").notNull(),
  zh: text("zh").notNull(),
  toneAr: text("tone_ar").notNull(),
  useWhenAr: text("use_when_ar").notNull(),
});

/** سجل الفحص والتوثيق (خدمات مدفوعة) */
export const verifications = pgTable("verifications", {
  id: serial("id").primaryKey(),
  supplierId: integer("supplier_id").notNull(),
  serviceAr: text("service_ar").notNull(),
  statusAr: text("status_ar").notNull(),
  priceUsd: doublePrecision("price_usd").notNull(),
  slaDays: integer("sla_days").notNull(),
});
