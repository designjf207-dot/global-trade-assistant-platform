"use client";

import { useEffect, useMemo, useState } from "react";
import { Bar, Reveal } from "./ui";
import {
  landedCost,
  delayCost,
  routeRiskIndex,
  freightCost,
  modeAr,
  usd,
  num,
  egp,
  MARGIN_PCT,
  RETURN_PCT,
  type Mode,
} from "@/lib/engine";

type Lane = any;
type Hs = any;
type Product = any;

export default function CalculatorClient({
  lanes,
  products,
  hsRows,
}: {
  lanes: Lane[];
  products: Product[];
  hsRows: Hs[];
}) {
  const [productId, setProductId] = useState(products[0]?.id);
  const [qty, setQty] = useState(12000);
  const [unitPrice, setUnitPrice] = useState(products[0]?.refPriceUsd ?? 4.2);
  const [incoterm, setIncoterm] = useState("FOB");
  const [laneCode, setLaneCode] = useState(lanes.find((l: Lane) => l.mode === "sea")?.code ?? lanes[0]?.code);
  const [inspection, setInspection] = useState(true);
  const [days, setDays] = useState(9);
  const [sellPrice, setSellPrice] = useState(Number((products[0]?.refPriceUsd * 2.4).toFixed(2)));
  const [hsQuery, setHsQuery] = useState("");
  const [hsMatch, setHsMatch] = useState<any>(null);
  const [hsBusy, setHsBusy] = useState(false);

  const product = products.find((p: Product) => p.id === productId) ?? products[0];
  const lane = lanes.find((l: Lane) => l.code === laneCode) ?? lanes[0];
  const hsRow =
    hsMatch && hsMatch.code !== "—"
      ? hsMatch
      : hsRows.find((h: Hs) => h.code === product?.hsCode) ?? hsRows[0];

  useEffect(() => {
    setUnitPrice(product.refPriceUsd);
    setSellPrice(Number((product.refPriceUsd * 2.4).toFixed(2)));
  }, [productId]); // eslint-disable-line react-hooks/exhaustive-deps

  const landed = useMemo(
    () =>
      landedCost({
        unitPriceUsd: unitPrice,
        qty,
        totalWeightKg: qty * (product?.weightKg ?? 0.2),
        totalCbm: qty * (product?.cbm ?? 0.0006),
        dutyPct: hsRow?.dutyPct ?? 10,
        vatPct: hsRow?.vatPct ?? 14,
        incoterm,
        lane,
        inspectionUsd: inspection ? 165 : 0,
        docsUsd: 45,
      }),
    [unitPrice, qty, product, hsRow, incoterm, lane, inspection],
  );

  const delay = useMemo(() => delayCost(days, lane, unitPrice * qty, qty, unitPrice), [days, lane, unitPrice, qty]);
  const risk = routeRiskIndex(lane);

  const revenue = sellPrice * qty * (1 - RETURN_PCT);
  const profit = revenue - landed.total;
  const marginPct = revenue > 0 ? (profit / revenue) * 100 : 0;

  const sameDest = lanes.filter((l: Lane) => l.destCityAr === lane.destCityAr);
  const modeOptions: { v: string; l: string }[] = [
    { v: "all", l: "كل الوسائل" },
    { v: "sea", l: "بحر" },
    { v: "air", l: "جواز" },
    { v: "rail", l: "سكة حديد" },
  ];
  const [modeFilter, setModeFilter] = useState("all");
  const visibleLanes = sameDest.filter((l: Lane) => modeFilter === "all" || l.mode === modeFilter);

  const runMatch = async () => {
    if (!hsQuery.trim()) return;
    setHsBusy(true);
    try {
      const r = await fetch(`/api/match?kind=hs&q=${encodeURIComponent(hsQuery)}`);
      const j = await r.json();
      setHsMatch(j.match);
    } finally {
      setHsBusy(false);
    }
  };

  const maxLayer = Math.max(...landed.layers.map((l) => l.value));
  let running = 0;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      {/* ═══ العمود الرئيسي ═══ */}
      <div>
        {/* المتحكمات */}
        <div className="border-2 border-ink bg-card">
          <div className="flex items-center justify-between border-b border-ink px-5 py-2.5">
            <span className="font-mono text-[11px] tracking-[0.18em]">INPUTS · مدخلات الاحتساب</span>
            <span className="doc-label">LIVE</span>
          </div>
          <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block sm:col-span-2">
              <span className="doc-label">المنتج</span>
              <select
                value={productId}
                onChange={(e) => setProductId(Number(e.target.value))}
                className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-[15px] outline-none focus:border-port"
              >
                {products.map((p: Product) => (
                  <option key={p.id} value={p.id}>
                    {p.titleAr} — HS {p.hsCode}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="doc-label">الكمية</span>
              <input
                type="number"
                min={1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                className="num mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-[15px] outline-none focus:border-port"
              />
            </label>
            <label className="block">
              <span className="doc-label">شروط التسليم Incoterm</span>
              <select
                value={incoterm}
                onChange={(e) => setIncoterm(e.target.value)}
                className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-[15px] outline-none focus:border-port"
              >
                {["EXW", "FOB", "CFR", "CIF", "DAP"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="block sm:col-span-2">
              <span className="doc-label flex items-center justify-between">
                <span>سعر الوحدة عند المصنع</span>
                <span className="num text-ink">{usd(unitPrice, 2)}</span>
              </span>
              <input
                type="range"
                min={Math.max(0.1, product.refPriceUsd * 0.4)}
                max={product.refPriceUsd * 2}
                step={product.refPriceUsd > 10 ? 0.5 : 0.05}
                value={unitPrice}
                onChange={(e) => setUnitPrice(Number(e.target.value))}
                className="mt-4 w-full"
              />
            </label>
            <label className="flex items-center gap-3 sm:col-span-2">
              <input
                type="checkbox"
                checked={inspection}
                onChange={(e) => setInspection(e.target.checked)}
                className="h-4 w-4 accent-[#C4402A]"
              />
              <span className="text-[14px]">
                إضافة فحص قبل الشحن ($165) ووثائق ($45)
                <span className="block text-[12px] text-kraft">
                  {product.titleAr} — {num(qty)} {product.unitAr}
                </span>
              </span>
            </label>
          </div>
        </div>

        {/* ═══ سلّم الكلفة الحقيقية ═══ */}
        <div className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3">
            <h2 className="font-display text-[30px] font-bold text-port">سلّم الكلفة الحقيقية</h2>
            <span className="doc-label">FOB {usd(unitPrice, 2)} → DOOR {usd(landed.perUnit, 2)}</span>
          </div>

          {/* الشريط المتراكم */}
          <div className="mt-5 flex h-9 w-full overflow-hidden border border-ink">
            {landed.layers.map((l) => {
              const w = (l.value / landed.total) * 100;
              if (w < 0.4) return null;
              return (
                <div
                  key={l.key}
                  title={`${l.labelAr}: ${usd(l.value)}`}
                  className={`h-full transition-all duration-500 ${l.surprise ? "bg-stamp" : l.key === "goods" ? "bg-port" : l.key === "vat" ? "bg-port2" : l.key === "duty" ? "bg-amber" : "bg-kraft"}`}
                  style={{ width: `${w}%` }}
                />
              );
            })}
          </div>
          <div className="mt-1 flex justify-between text-[11.5px] text-kraft">
            <span className="num">{landed.goodsPct.toFixed(0)}٪ بضاعة</span>
            <span className="num text-stamp">{landed.surprisePct.toFixed(0)}٪ مفاجآت</span>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="manifest min-w-[640px]">
              <thead>
                <tr>
                  <th>#</th>
                  <th>الطبقة</th>
                  <th>التفسير</th>
                  <th>القيمة</th>
                  <th>التراكمي</th>
                  <th>من الكلفة</th>
                </tr>
              </thead>
              <tbody>
                {landed.layers.map((l, i) => {
                  running += l.value;
                  const run = running;
                  return (
                    <Reveal as="tr" key={l.key} delay={i * 45}>
                      <td className="num text-[12px] text-kraft">{String(i + 1).padStart(2, "0")}</td>
                      <td>
                        <span className={l.surprise ? "font-semibold text-stamp" : "font-semibold"}>{l.labelAr}</span>
                        {l.surprise && <span className="mr-2 border border-stamp px-1 text-[10px] text-stamp">غير معلن</span>}
                      </td>
                      <td className="text-[12.5px] text-kraft">{l.noteAr}</td>
                      <td className="w-32">
                        <div className="flex items-center gap-2">
                          <div className="flex-1">
                            <Bar value={(l.value / maxLayer) * 100} tone={l.surprise ? "stamp" : "port"} />
                          </div>
                          <span className={`num text-[13.5px] ${l.surprise ? "text-stamp" : ""}`}>{usd(l.value)}</span>
                        </div>
                      </td>
                      <td className="num text-[13px] text-kraft">{usd(run)}</td>
                      <td className="num text-[13px]">{((l.value / landed.total) * 100).toFixed(1)}٪</td>
                    </Reveal>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-2 border-ink bg-card p-5">
            <div>
              <div className="doc-label">TOTAL LANDED · الكلفة عند الباب</div>
              <div className="num text-[42px] font-semibold leading-none text-port">{usd(landed.total)}</div>
              <div className="num mt-1 text-[14px] text-kraft">{egp(landed.total)}</div>
            </div>
            <div className="text-left">
              <div className="doc-label">PER UNIT · للوحدة</div>
              <div className="num text-[30px] font-semibold leading-none">{usd(landed.perUnit, 2)}</div>
              <div className="num text-[13px] text-kraft">
                سعر المصنع {usd(unitPrice, 2)} · +{(((landed.perUnit - unitPrice) / unitPrice) * 100).toFixed(0)}٪
              </div>
            </div>
            <div className="stamp px-4 py-2 text-[13px]">
              المفاجآت {landed.surprisePct.toFixed(0)}٪ · {usd(landed.surprise)}
            </div>
          </div>
        </div>

        {/* ═══ محاكي التأخير ═══ */}
        <div className="mt-12 border-2 border-ink bg-card">
          <div className="flex items-center justify-between border-b border-ink px-5 py-2.5">
            <span className="font-mono text-[11px] tracking-[0.18em]">DELAY SIMULATOR · ماذا لو تأخرت؟</span>
            <span className={`num text-[12px] ${delay.breach ? "text-stamp" : "text-verd"}`}>
              مهلة مجانية {lane.freeTimeDays} أيام
            </span>
          </div>
          <div className="grid gap-6 p-5 md:grid-cols-[1fr_1.25fr]">
            <div>
              <label className="block">
                <span className="doc-label flex items-center justify-between">
                  <span>أيام التأخير عن الموعد</span>
                  <span className="num text-[22px] font-semibold text-stamp">{days}</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={30}
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="mt-4 w-full"
                />
              </label>
              <div className="mt-6 border-r-4 border-stamp bg-paper2/70 p-4">
                <div className="doc-label text-stamp">COST OF DELAY · كلفة التأخير</div>
                <div className="num mt-1 text-[38px] font-semibold leading-none text-stamp">{usd(delay.total)}</div>
                <div className="mt-1 text-[13.5px] text-ink2">
                  {delay.pctOfGoods.toFixed(1)}٪ من قيمة البضاعة · {usd(delay.perUnit, 2)} عن كل وحدة
                </div>
              </div>
              <p className="mt-3 text-[13.5px] leading-relaxed text-ink2">
                {delay.breach
                  ? "تجاوزت المهلة المجانية: بدأت الديموريج والتخزين بالعمل، وكل يوم يقتطع من هامشك ويقرّب موعد الموسم."
                  : "ما زلت داخل المهلة المجانية — التأخير يكلّفك تمويلاً وفرصة بيع فقط، بلا رسوم ميناء."}
              </p>
            </div>
            <div>
              <table className="manifest">
                <thead>
                  <tr>
                    <th>البند</th>
                    <th>الحساب</th>
                    <th>القيمة</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { k: "ديموريج الحاوية", c: `(${Math.max(0, days - lane.freeTimeDays)} يوم × ${usd(lane.demurragePerDay)})`, v: delay.demurrage },
                    { k: "احتجاز الحاوية الفارغة", c: `(${Math.max(0, days - lane.freeTimeDays)} يوم × $46)`, v: delay.detention },
                    { k: "تخزين في المستودع", c: `${days} يوم × $38`, v: delay.storage },
                    { k: "تكلفة تمويل رأس المال", c: `${days} يوم من 14٪ سنوياً`, v: delay.capital },
                    { k: "فرصة بيع ضائعة", c: "موسم مفقود", v: delay.lostSales },
                    { k: "زيادة مخاطر المرتجعات", c: "تخزين أطول = عيوب أكثر", v: delay.returnRisk },
                  ].map((r, i) => (
                    <tr key={r.k}>
                      <td className="text-[13.5px]">{r.k}</td>
                      <td className="num text-[12px] text-kraft">{r.c}</td>
                      <td className={`num text-[14px] ${i > 2 ? "text-stamp" : ""}`}>{usd(r.v)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ═══ مقارنة وسائل النقل + مؤشر المخاطر ═══ */}
        <div className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3">
            <h2 className="font-display text-[30px] font-bold text-port">
              مقارنة النقل {lane.originCityAr} ← {lane.destCityAr}
            </h2>
            <div className="flex gap-1.5">
              {modeOptions.map((m) => (
                <button
                  key={m.v}
                  onClick={() => setModeFilter(m.v)}
                  className={`border px-3 py-1.5 text-[12.5px] transition-colors ${
                    modeFilter === m.v ? "border-port bg-port text-paper" : "border-rule text-ink2 hover:border-port"
                  }`}
                >
                  {m.l}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="manifest min-w-[900px]">
              <thead>
                <tr>
                  <th>الوسيلة</th>
                  <th>الناقل</th>
                  <th>أيام</th>
                  <th>كلفة الشحن</th>
                  <th>كلفة كل يوم</th>
                  <th>الالتزام</th>
                  <th>CO₂/طن</th>
                  <th>مؤشر المخاطر</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {visibleLanes.map((l: Lane, i: number) => {
                  const r = routeRiskIndex(l);
                  const f = freightCost(l, qty * product.cbm, qty * product.weightKg);
                  const active = l.code === lane.code;
                  return (
                    <Reveal as="tr" key={l.code} delay={i * 50}>
                      <td>
                        <span className={`font-semibold ${active ? "text-stamp" : ""}`}>{modeAr[l.mode as Mode]}</span>
                        <div className="num text-[11px] text-kraft">{l.code}</div>
                      </td>
                      <td className="text-[13px]">{l.carrierAr}</td>
                      <td className="num text-[17px] font-semibold">{l.transitDays}</td>
                      <td className="num">{usd(f)}</td>
                      <td className="num">{usd(f / Math.max(1, l.transitDays))}</td>
                      <td className="num">{l.reliabilityPct}٪</td>
                      <td className="num text-[13px] text-kraft">{l.co2PerTonne}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <span className="num w-7 text-[14px]">{r.score.toFixed(0)}</span>
                          <span
                            className={`px-2 py-[2px] text-[11px] ${
                              r.band === "منخفض"
                                ? "bg-verd text-paper"
                                : r.band === "متوسط"
                                  ? "bg-amber text-paper"
                                  : "bg-stamp text-paper"
                            }`}
                          >
                            {r.band}
                          </span>
                        </div>
                        <div className="mt-1.5 w-28">
                          <Bar value={r.score} tone={r.band === "منخفض" ? "verd" : r.band === "متوسط" ? "kraft" : "stamp"} />
                        </div>
                      </td>
                      <td>
                        <button
                          onClick={() => setLaneCode(l.code)}
                          className={`border px-3 py-1.5 text-[12px] transition-colors ${
                            active ? "border-stamp bg-stamp text-paper" : "border-port text-port hover:bg-port hover:text-paper"
                          }`}
                        >
                          {active ? "مُختار" : "اعتمد المسار"}
                        </button>
                      </td>
                    </Reveal>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-[1.1fr_1fr]">
            <div className="border border-ink/30 bg-card p-5">
              <div className="doc-label">ROUTE RISK INDEX · تفكيك مؤشر المخاطر</div>
              <div className="mt-1 font-display text-[21px] font-bold text-ink">{lane.code} — {lane.noteAr}</div>
              <div className="mt-4 space-y-2.5">
                {risk.components.map((c) => (
                  <div key={c.key} className="flex items-center gap-3">
                    <span className="w-40 shrink-0 text-[13px] text-ink2">
                      {c.labelAr} <span className="text-kraft">({Math.round(c.weight * 100)}٪)</span>
                    </span>
                    <div className="flex-1">
                      <Bar value={c.value} tone={c.value > 60 ? "stamp" : c.value > 35 ? "kraft" : "verd"} />
                    </div>
                    <span className="num w-24 text-left text-[12px] text-kraft">{c.raw}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between border-t-2 border-ink pt-3">
                <span className="text-[14px] font-semibold">الدرجة المركّبة</span>
                <span className="num text-[26px] font-semibold text-stamp">
                  {risk.score.toFixed(0)} <span className="text-[14px]">— {risk.band}</span>
                </span>
              </div>
            </div>

            {/* مطابق رمز HS */}
            <div className="border border-ink/30 bg-card p-5">
              <div className="doc-label">HS MATCHER · مطابق النظام المنسق</div>
              <div className="mt-3 flex gap-2">
                <input
                  value={hsQuery}
                  onChange={(e) => setHsQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && runMatch()}
                  placeholder="اكتب وصف السلعة… مثال: زجاجات بلاستيكية"
                  className="flex-1 border border-rule bg-paper px-3 py-2.5 text-[14.5px] outline-none focus:border-port"
                />
                <button
                  onClick={runMatch}
                  disabled={hsBusy}
                  className="bg-port px-4 py-2.5 text-[14px] font-semibold text-paper hover:bg-stamp disabled:opacity-50"
                >
                  {hsBusy ? "…" : "طابق"}
                </button>
              </div>
              <div className="mt-4">
                <div className="num text-[34px] font-semibold leading-none text-port">{hsRow?.code}</div>
                <div className="mt-2 text-[15px] font-semibold">{hsRow?.headingAr}</div>
                <p className="mt-1 text-[13.5px] leading-relaxed text-ink2">{hsRow?.descriptionAr}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="border border-port/60 px-2 py-1 text-[12px] text-port">رسوم {hsRow?.dutyPct}٪</span>
                  <span className="border border-port/60 px-2 py-1 text-[12px] text-port">ض.ق.م {hsRow?.vatPct}٪</span>
                  {hsRow?.restricted && (
                    <span className="border border-stamp px-2 py-1 text-[12px] text-stamp">يتطلب شهادة/تسجيل مسبق</span>
                  )}
                </div>
                {hsRow?.noteAr && (
                  <p className="mt-3 border-r-2 border-stamp pr-3 text-[13px] leading-relaxed text-ink2">{hsRow.noteAr}</p>
                )}
                {hsMatch?.how && <div className="doc-label mt-3">{hsMatch.how} · {hsMatch.confidence}٪ ثقة</div>}
              </div>
            </div>
          </div>
        </div>

        {/* ═══ حصيلة الصفقة ═══ */}
        <div className="mt-12 border-2 border-ink bg-card p-6">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink pb-3">
            <h2 className="font-display text-[28px] font-bold text-port">حصيلة الصفقة — هل تربح فعلاً؟</h2>
            <span className="doc-label">P&L AFTER RETURNS {RETURN_PCT * 100}٪</span>
          </div>
          <div className="mt-5 grid gap-6 md:grid-cols-[320px_1fr]">
            <label className="block">
              <span className="doc-label flex items-center justify-between">
                <span>سعر البيع للوحدة</span>
                <span className="num text-ink">{usd(sellPrice, 2)}</span>
              </span>
              <input
                type="range"
                min={unitPrice}
                max={unitPrice * 5}
                step={0.05}
                value={sellPrice}
                onChange={(e) => setSellPrice(Number(e.target.value))}
                className="mt-4 w-full"
              />
              <span className="mt-2 block text-[12.5px] text-kraft">
                هامش مرجعي {Math.round(MARGIN_PCT * 100)}٪ · مرتجعات {RETURN_PCT * 100}٪ من المبيعات
              </span>
            </label>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="border-t-2 border-ink pt-3">
                <div className="doc-label">الإيراد بعد المرتجعات</div>
                <div className="num text-[26px] font-semibold text-port">{usd(revenue)}</div>
              </div>
              <div className="border-t-2 border-ink pt-3">
                <div className="doc-label">الكلفة الأرضية</div>
                <div className="num text-[26px] font-semibold">{usd(landed.total)}</div>
              </div>
              <div
                className={`border-t-2 pt-3 ${profit >= 0 ? "border-verd" : "border-stamp"}`}
              >
                <div className="doc-label">صافي الربح</div>
                <div className={`num text-[26px] font-semibold ${profit >= 0 ? "text-verd" : "text-stamp"}`}>
                  {usd(profit)}
                </div>
              </div>
            </div>
          </div>
          <div
            className={`mt-5 flex flex-wrap items-center gap-4 p-4 ${profit >= 0 ? "bg-verd/10" : "bg-stamp/10"}`}
          >
            <span className={`num text-[40px] font-semibold ${profit >= 0 ? "text-verd" : "text-stamp"}`}>
              {marginPct.toFixed(1)}٪
            </span>
            <p className="flex-1 text-[14.5px] leading-relaxed text-ink2">
              {profit < 0
                ? "الصفقة خاسرة عند هذه الكلفة: الخصم في السعر أو كلفة الشحن يؤكل قبل أن تصل البضاعة إليك. أعد التفاوض على Incoterm أو غيّر المسار."
                : marginPct < 12
                  ? "هامش ضعيف: أي يوم تأخير إضافي أو نسبة مرتجعات أعلى ستأكله. قاوم على السعر أو قلّل الكمية غير الضرورية."
                  : "هامش سليم بعد خصم المرتجعات — يمكن اعتماد الصفقة مع احتياطي تأخير من مؤشر مخاطر المسار."}
            </p>
            <span className="doc-label">
              وحدة {usd(landed.perUnit, 2)} ← بيع {usd(sellPrice, 2)}
            </span>
          </div>
        </div>
      </div>

      {/* ═══ الريل الجانبي اللاصق ═══ */}
      <aside className="lg:sticky lg:top-32 lg:self-start">
        <div className="border-2 border-ink bg-deep p-5 text-paper">
          <div className="doc-label text-paper/60">LIVE SUMMARY · الملخص</div>
          <div className="mt-4 space-y-4">
            {[
              { l: "الكلفة عند الباب", v: usd(landed.total), s: `${usd(landed.perUnit, 2)} للوحدة` },
              { l: "المفاجآت", v: `${landed.surprisePct.toFixed(0)}٪`, s: usd(landed.surprise), danger: true },
              { l: `كلفة تأخير ${days} يوم`, v: usd(delay.total), s: delay.breach ? "تجاوز المهلة المجانية" : "ضمن المهلة", danger: delay.breach },
              { l: "مؤشر مخاطر المسار", v: risk.score.toFixed(0), s: risk.band, danger: risk.band === "مرتفع" || risk.band === "حرج" },
              { l: "صافي الربح", v: usd(profit), s: `${marginPct.toFixed(1)}٪ هامش`, danger: profit < 0 },
            ].map((x) => (
              <div key={x.l} className="border-b border-paper/20 pb-3">
                <div className="text-[12.5px] text-paper/60">{x.l}</div>
                <div className={`num text-[27px] font-semibold leading-tight ${x.danger ? "text-[#FF7A5C]" : "text-paper"}`}>
                  {x.v}
                </div>
                <div className="text-[12px] text-paper/55">{x.s}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 border border-paper/30 p-3 text-[12.5px] leading-relaxed text-paper/70">
            المسار: <span className="num">{lane.code}</span> · {lane.originCityAr} ← {lane.destCityAr} ·{" "}
            {lane.transitDays} يوم · مهلة {lane.freeTimeDays} أيام
          </div>
          <a
            href="/discover"
            className="mt-4 block bg-stamp px-4 py-3 text-center text-[14px] font-semibold text-paper transition-colors hover:bg-paper hover:text-deep"
          >
            قارن عروض على هذه الأرقام ←
          </a>
        </div>

        <div className="mt-5 border border-ink/30 bg-card p-5">
          <div className="doc-label">ASSUMPTIONS · افتراضات</div>
          <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-ink2">
            <li>· ض.ق.م {hsRow?.vatPct}٪ على القيمة + الرسوم + التخليص</li>
            <li>· تمويل رأس المال 14٪ سنوياً لمدة 45 يوماً</li>
            <li>· مرتجعات وعيوب {RETURN_PCT * 100}٪ من المبيعات</li>
            <li>· تأخير جمركي متوقع {lane.customsDelayDays} يوم لهذا المسار</li>
            <li>· تقديرات إرشادية للاحتساب الأولي — تُعتمد عند العرض على المخلص</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
