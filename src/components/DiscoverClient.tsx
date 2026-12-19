"use client";

import { Fragment, useEffect, useState } from "react";
import { Bar, Reveal, Tag } from "./ui";
import { num, usd } from "@/lib/engine";

type SupplierRow = any;
type DiscoverData = any;

const DESTS = ["مصر", "الإمارات", "السعودية", "تركيا", "ألمانيا"];
const MODES = [
  { v: "sea", l: "شحن بحري" },
  { v: "air", l: "شحن جوي" },
  { v: "rail", l: "سكة حديد" },
];

export default function DiscoverClient({ initialQuery = "سماعات لاسلكية" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [qty, setQty] = useState(5000);
  const [dest, setDest] = useState("مصر");
  const [mode, setMode] = useState("sea");
  const [data, setData] = useState<DiscoverData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const [rfq, setRfq] = useState<any>(null);

  const search = async (q = query, k = qty, d = dest, m = mode) => {
    setLoading(true);
    setErr("");
    try {
      const r = await fetch(`/api/discover?query=${encodeURIComponent(q)}&qty=${k}&dest=${encodeURIComponent(d)}&mode=${m}`);
      if (!r.ok) throw new Error("bad");
      setData(await r.json());
    } catch {
      setErr("تعذّر الاتصال بخدمة الاكتشاف. أعد المحاولة.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    search();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createRfq = async () => {
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/rfq", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query, qty, destCountryAr: dest, incoterm: "FOB" }),
      });
      if (!r.ok) throw new Error("bad");
      setRfq(await r.json());
      document.getElementById("rfq-out")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch {
      setErr("تعذّر إنشاء طلب العروض.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      {/* لوحة البحث */}
      <div className="border-2 border-ink bg-card">
        <div className="flex items-center justify-between border-b border-ink px-5 py-2.5">
          <span className="font-mono text-[11px] tracking-[0.18em]">SUPPLIER DISCOVERY · استكشاف الموردين</span>
          <span className="doc-label">STEP 01—03</span>
        </div>
        <div className="grid gap-4 p-5 md:grid-cols-[2fr_1fr_1fr_1fr_auto]">
          <label className="block">
            <span className="doc-label">المنتج (اكتب اسمه أو صِفه)</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && search()}
              className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-[15px] outline-none focus:border-port"
              placeholder="مثال: سماعات لاسلكية بلوتوث"
            />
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
            <span className="doc-label">الوجهة</span>
            <select
              value={dest}
              onChange={(e) => setDest(e.target.value)}
              className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-[15px] outline-none focus:border-port"
            >
              {DESTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="doc-label">وسيلة النقل</span>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="mt-1.5 w-full border border-rule bg-paper px-3 py-2.5 text-[15px] outline-none focus:border-port"
            >
              {MODES.map((m) => (
                <option key={m.v} value={m.v}>
                  {m.l}
                </option>
              ))}
            </select>
          </label>
          <button
            onClick={() => search()}
            className="self-end bg-port px-6 py-2.5 text-[14.5px] font-semibold text-paper transition-colors hover:bg-stamp"
          >
            رتّب المرشحين
          </button>
          <div className="flex flex-wrap items-center gap-2 md:col-span-5">
            <span className="doc-label">أمثلة سريعة</span>
            {["سماعات لاسلكية", "هاتف ذكي", "تيشيرت قطن", "خلاط كهربائي", "علب تغليف مقوّاة", "زجاجات بلاستيكية"].map(
              (t) => (
                <button
                  key={t}
                  onClick={() => {
                    setQuery(t);
                    search(t);
                  }}
                  className="border border-rule px-3 py-1.5 text-[12.5px] text-ink2 transition-colors hover:border-stamp hover:text-stamp"
                >
                  {t}
                </button>
              ),
            )}
          </div>
        </div>
      </div>

      {err && <div className="mt-4 border-r-4 border-stamp bg-stamp/8 px-4 py-3 text-[14px] text-stamp">{err}</div>}

      {loading && (
        <div className="mt-6 space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-16 animate-pulse bg-card" style={{ opacity: 1 - i * 0.18 }} />
          ))}
        </div>
      )}

      {data && !loading && (
        <>
          {/* نتيجة المطابقة */}
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="border border-ink/30 bg-card p-5">
              <div className="doc-label">MATCHED PRODUCT · المنتج المطابَق</div>
              <div className="mt-2 font-display text-[22px] font-bold text-ink">{data.product.titleAr}</div>
              <div className="text-[13px] text-kraft">{data.product.titleEn}</div>
              <div className="num mt-3 text-[13px] text-ink2">
                سعر مرجعي {usd(data.product.refPriceUsd, 2)} / {data.product.unitAr} · وزن {data.product.weightKg} كجم
              </div>
            </div>
            <div className="border border-ink/30 bg-card p-5">
              <div className="flex items-center justify-between">
                <span className="doc-label">HS CODE · النظام المنسق</span>
                <span className="num text-[11px] text-stamp">{data.hs.confidence}٪ ثقة</span>
              </div>
              <div className="num mt-2 text-[30px] font-semibold leading-none text-port">{data.hs.code}</div>
              <div className="mt-2 text-[13.5px] leading-snug text-ink2">{data.hs.headingAr}</div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Tag tone="port">رسوم {data.hs.dutyPct}٪</Tag>
                <Tag tone="port">ض.ق.م {data.hs.vatPct}٪</Tag>
                {data.hs.restricted && <Tag tone="stamp">يتطلب شهادة مطابقة</Tag>}
              </div>
              <div className="doc-label mt-3">{data.hs.how}</div>
            </div>
            <div className="border border-ink/30 bg-card p-5">
              <div className="doc-label">SELECTED LANE · المسار</div>
              <div className="mt-2 font-display text-[20px] font-bold text-ink">{data.lane?.label}</div>
              <div className="mt-2 text-[13.5px] text-ink2">
                {data.lane?.carrierAr} · {data.lane?.modeAr}
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-rule pt-3">
                <div>
                  <div className="num text-[19px] font-semibold text-port">{data.lane?.transitDays}</div>
                  <div className="text-[11px] text-kraft">يوم</div>
                </div>
                <div>
                  <div className="num text-[19px] font-semibold text-port">{data.lane?.reliabilityPct}٪</div>
                  <div className="text-[11px] text-kraft">التزام</div>
                </div>
                <div>
                  <div className="num text-[19px] font-semibold text-stamp">{usd(data.lane?.freightUsd ?? 0)}</div>
                  <div className="text-[11px] text-kraft">شحن</div>
                </div>
              </div>
            </div>
          </div>

          {/* جدول المرشحين */}
          <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-3">
            <h2 className="font-display text-[28px] font-bold text-port">
              {data.suppliers.length} موردين مرشّحين — مرتّبين بالدرجة المركّبة
            </h2>
            <span className="doc-label">SCORE = 24٪ تصنيف · 18٪ تحقق · 20٪ سعر · 13٪ توريد · 10٪ moq · 15٪ التزام</span>
          </div>

          <div className="overflow-x-auto">
            <table className="manifest min-w-[980px]">
              <thead>
                <tr>
                  <th>#</th>
                  <th>المورد</th>
                  <th>الدرجة</th>
                  <th>التحقق</th>
                  <th>MOQ</th>
                  <th>التوريد</th>
                  <th>سعر الوحدة</th>
                  <th>الكلفة عند الباب/وحدة</th>
                  <th>الكلفة الكلية</th>
                  <th>المفاجآت</th>
                </tr>
              </thead>
              <tbody>
                {data.suppliers.map((s: SupplierRow, i: number) => (
                  <Fragment key={s.id}>
                    <Reveal as="tr" delay={i * 50}>
                      <td className="num text-[15px] text-stamp">{String(i + 1).padStart(2, "0")}</td>
                      <td>
                        <button
                          onClick={() => setOpen(open === s.id ? null : s.id)}
                          className="text-right font-semibold hover:text-stamp"
                        >
                          {s.nameAr}
                        </button>
                        <div className="text-[11.5px] text-kraft">
                          {s.cityAr}، {s.countryAr} · {s.gateAr}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1.5">
                          {s.tagsAr.split(",").slice(0, 3).map((t: string) => (
                            <span key={t} className="border border-rule px-1.5 py-[1px] text-[10.5px] text-kraft">
                              {t}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <div className="num text-[19px] font-semibold leading-none text-port">{s.score}</div>
                        <div className="mt-1.5 w-24">
                          <Bar value={s.score} tone={s.score > 70 ? "port" : s.score > 55 ? "kraft" : "stamp"} />
                        </div>
                      </td>
                      <td>
                        {s.verified ? <Tag tone="verd">موثّق</Tag> : <Tag tone="stamp">غير متحقق</Tag>}
                        <div className="mt-1 text-[11px] text-kraft">{s.auditAr}</div>
                      </td>
                      <td className={`num ${s.fitsMoq ? "" : "text-stamp"}`}>{num(s.moq)}</td>
                      <td className="num">{s.leadTimeDays} يوم</td>
                      <td className="num">{usd(s.unitPrice, 2)}</td>
                      <td className="num text-[15px] font-semibold">{usd(s.landedPerUnit, 2)}</td>
                      <td className="num">{usd(s.landedTotal)}</td>
                      <td className={`num ${s.surprisePct > 20 ? "text-stamp" : "text-kraft"}`}>
                        {s.surprisePct}٪
                      </td>
                    </Reveal>
                    {open === s.id && (
                      <tr>
                        <td colSpan={10} className="bg-paper2/70">
                          <div className="grid gap-6 md:grid-cols-[1.3fr_1fr]">
                            <div>
                              <div className="doc-label mb-2">تفصيل الدرجة · SCORE BREAKDOWN</div>
                              <div className="grid gap-2 sm:grid-cols-2">
                                {s.parts.map((p: any) => (
                                  <div key={p.key} className="flex items-center gap-2">
                                    <span className="w-32 text-[12.5px] text-ink2">{p.labelAr}</span>
                                    <div className="flex-1">
                                      <Bar value={p.value} tone={p.value > 70 ? "port" : p.value > 45 ? "kraft" : "stamp"} />
                                    </div>
                                    <span className="num w-8 text-[12px]">{Math.round(p.value)}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div className="text-[13.5px] leading-relaxed text-ink2">
                              <div className="doc-label mb-2">شروط التعامل</div>
                              <p>
                                <strong>الدفع:</strong> {s.paymentAr}
                              </p>
                              <p>
                                <strong>التسليم:</strong> {s.incotermsAr} · التزام {s.onTimePct}٪ · استجابة{" "}
                                {s.responseRate}٪
                              </p>
                              <p>
                                <strong>التصدير:</strong> {s.exportPct}٪ من إنتاجه موجّه للتصدير · تقييم {s.rating}/5 من{" "}
                                {s.reviews} مراجعة
                              </p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 border-2 border-ink bg-card p-5">
            <div className="flex-1">
              <div className="font-display text-[22px] font-bold text-ink">اطلب عرضاً موحّداً من المرشحين</div>
              <p className="mt-1 text-[14px] text-ink2">
                نموذج واحد يذهب إلى المرشحين الستة، ويُعاد في جدول مقارنة بكلفة أرضية لكل عرض — لا رسائل متفرقة
                بمعايير مختلفة.
              </p>
            </div>
            <button
              onClick={createRfq}
              disabled={busy}
              className="bg-stamp px-6 py-3.5 text-[15px] font-semibold text-paper transition-colors hover:bg-port disabled:opacity-50"
            >
              {busy ? "جارٍ الإرسال…" : "أنشئ طلب العروض ←"}
            </button>
          </div>
        </>
      )}

      {/* ناتج طلب العروض */}
      {rfq && (
        <div id="rfq-out" className="mt-10 scroll-mt-32">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-3">
            <div>
              <div className="doc-label">REQUEST FOR QUOTATION · طلب عروض موحّد</div>
              <h2 className="font-display text-[30px] font-bold text-port">
                {rfq.rfq.ref} — {rfq.rfq.productTitleAr}
              </h2>
            </div>
            <div className="text-left">
              <div className="doc-label">أقل كلفة أرضية مقابل أعلى</div>
              <div className="num text-[26px] font-semibold text-stamp">
                +{rfq.summary.spread}٪ · {usd(rfq.summary.worstSpreadUsd)}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-3 text-[13.5px]">
            <Tag tone="port">الكمية {num(rfq.rfq.qty)} {rfq.rfq.unitAr}</Tag>
            <Tag tone="port">{rfq.rfq.incoterm}</Tag>
            <Tag tone="port">{rfq.lane.label} · {rfq.lane.transitDays} يوم</Tag>
            {rfq.hs && <Tag tone="stamp">HS {rfq.hs.code} · رسوم {rfq.hs.dutyPct}٪</Tag>}
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="manifest min-w-[900px]">
              <thead>
                <tr>
                  <th>الترتيب</th>
                  <th>المورد</th>
                  <th>سعر العرض</th>
                  <th>الحد الأدنى</th>
                  <th>التوريد</th>
                  <th>العينة</th>
                  <th>قيمة البضاعة</th>
                  <th>الكلفة عند الباب</th>
                  <th>للوحدة</th>
                  <th>المفاجآت</th>
                </tr>
              </thead>
              <tbody>
                {rfq.offers.map((o: any, i: number) => (
                  <Reveal as="tr" key={o.id} delay={i * 60}>
                    <td>
                      {i === 0 ? (
                        <span className="stamp stamp-in inline-block px-2 py-1 text-[10px]">best landed</span>
                      ) : (
                        <span className="num text-[15px] text-kraft">{String(i + 1).padStart(2, "0")}</span>
                      )}
                    </td>
                    <td>
                      <div className="font-semibold">{o.supplier.nameAr}</div>
                      <div className="text-[11.5px] text-kraft">
                        {o.supplier.cityAr}، {o.supplier.countryAr} · {o.supplier.onTimePct}٪ التزام
                      </div>
                      <div className={`mt-1 text-[11px] ${o.supplier.verified ? "text-verd" : "text-stamp"}`}>
                        {o.supplier.verified ? "موثّق — " : "غير متحقق — "}
                        {o.noteAr}
                      </div>
                    </td>
                    <td className="num">{usd(o.priceUsd, 2)}</td>
                    <td className="num">{num(o.moq)}</td>
                    <td className="num">{o.leadTimeDays} يوم</td>
                    <td className="num">{o.sampleDays} يوم</td>
                    <td className="num">{usd(o.goodsUsd)}</td>
                    <td className={`num text-[15px] font-semibold ${i === 0 ? "text-verd" : "text-ink"}`}>
                      {usd(o.landedTotal)}
                    </td>
                    <td className="num">{usd(o.landedPerUnit, 2)}</td>
                    <td className={`num ${o.surprisePct > 20 ? "text-stamp" : "text-kraft"}`}>{o.surprisePct}٪</td>
                  </Reveal>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="border-r-4 border-verd bg-card p-4">
              <div className="doc-label text-verd">الأفضل عند الباب</div>
              <div className="mt-1 font-display text-[20px] font-bold">{rfq.summary.best?.nameAr}</div>
              <div className="num text-[15px] text-ink2">
                {usd(rfq.summary.best?.perUnit ?? 0, 2)} للوحدة · {usd(rfq.summary.best?.total ?? 0)}
              </div>
            </div>
            <div className="border-r-4 border-stamp bg-card p-4">
              <div className="doc-label text-stamp">فارق المراتب</div>
              <div className="num mt-1 text-[30px] font-semibold">{rfq.summary.spread}٪</div>
              <p className="text-[13px] text-ink2">
                لو اخترت أرخص عرض «سعراً» فقط لكنت خسرت الفارق بعد إضافة الجمارك والشحن.
              </p>
            </div>
            <div className="border-r-4 border-port bg-card p-4">
              <div className="doc-label text-port">الخطوة التالية</div>
              <p className="mt-1 text-[14px] leading-relaxed text-ink2">
                راجع <a className="font-semibold text-stamp underline" href="/calculator">سلّم الكلفة الحقيقية</a> بسعر
                العرض الفائز، ثم افتح <a className="font-semibold text-stamp underline" href="/translate">طاولة التفاوض</a>{" "}
                لصياغة ردّ على الفارق.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
