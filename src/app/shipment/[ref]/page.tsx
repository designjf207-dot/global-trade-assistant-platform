import Link from "next/link";
import { notFound } from "next/navigation";
import { getShipment, allShipments } from "@/lib/queries";
import { routeRiskIndex, delayCost, usd, num, modeAr, type Mode } from "@/lib/engine";
import { Bar, Reveal, Tag } from "@/components/ui";

export const dynamic = "force-dynamic";

const DOC_STATUS: Record<string, { l: string; tone: string; bar: string }> = {
  valid: { l: "سارية", tone: "text-verd border-verd", bar: "bg-verd" },
  pending: { l: "قيد الإصدار", tone: "text-amber border-amber", bar: "bg-amber" },
  expiring: { l: "قرب الانتهاء", tone: "text-stamp border-stamp", bar: "bg-stamp" },
  missing: { l: "ناقصة", tone: "text-stamp border-stamp", bar: "bg-stamp" },
};

export default async function ShipmentPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const s = await getShipment(ref);
  if (!s) notFound();
  const all = await allShipments();

  const risk = s.lane ? routeRiskIndex(s.lane) : null;
  const delay = s.lane
    ? delayCost(s.delayDays, s.lane, s.valueUsd, s.qty, s.valueUsd / Math.max(1, s.qty))
    : null;
  const docsDone = s.docs.filter((d) => d.statusAr === "valid").length;
  const docsMissing = s.docs.filter((d) => d.statusAr === "missing" || d.statusAr === "expiring");
  const docFees = s.docs.reduce((a, b) => a + b.feeUsd, 0);
  const doneSteps = s.steps.filter((x) => x.done).length;
  const progress = Math.round((doneSteps / s.steps.length) * 100);

  return (
    <main className="mx-auto max-w-[1400px] px-5 py-10 md:px-8">
      {/* ترويسة الملف */}
      <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-ink pb-5">
        <div>
          <div className="flex items-center gap-3">
            <span className="doc-label">SHIPMENT FILE · ملف شحنة</span>
            <span className="num text-[12px] text-stamp">{s.ref}</span>
          </div>
          <h1 className="mt-2 font-display text-[36px] font-bold leading-tight text-port md:text-[48px]">
            {s.productTitleAr}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[14px] text-ink2">
            <span>{s.supplier?.nameAr}</span>
            <span className="text-kraft">·</span>
            <span className="num">
              {num(s.qty)} {s.unitAr}
            </span>
            <span className="text-kraft">·</span>
            <span className="num">HS {s.hsCode}</span>
            <span className="text-kraft">·</span>
            <span>{s.incoterm}</span>
          </div>
        </div>
        <div className="flex items-center gap-5">
          <div className="text-left">
            <div className="doc-label">INVOICE VALUE</div>
            <div className="num text-[30px] font-semibold leading-none text-port">{usd(s.valueUsd)}</div>
          </div>
          <div className={`stamp px-4 py-2 text-[13px] ${s.delayDays > 0 ? "" : "border-verd text-verd"}`}>
            {s.statusAr}
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_310px]">
        <div>
          {/* الخط الزمني */}
          <div className="flex items-end justify-between border-b border-ink pb-2">
            <h2 className="font-display text-[26px] font-bold text-ink">خط سير الشحنة</h2>
            <span className="num text-[13px] text-kraft">
              {doneSteps}/{s.steps.length} مراحل · {progress}٪
            </span>
          </div>
          <div className="mt-4 h-2 w-full bg-paper2">
            <div className="h-full bg-port transition-all duration-700" style={{ width: `${progress}%` }} />
          </div>

          <ol className="mt-6">
            {s.steps.map((st, i) => (
              <Reveal as="li" key={st.id} delay={i * 60}>
                <div className="grid grid-cols-[54px_1fr_auto] items-start gap-4 border-b border-rule py-4">
                  <div
                    className={`num flex h-11 w-11 items-center justify-center border-2 text-[12px] ${
                      st.done ? "border-port bg-port text-paper" : "border-rule text-kraft"
                    }`}
                  >
                    {st.code}
                  </div>
                  <div>
                    <div className={`text-[16px] font-semibold ${st.done ? "text-ink" : "text-kraft"}`}>
                      {st.labelAr}
                    </div>
                    <div className="text-[13px] text-kraft">{st.locationAr}</div>
                  </div>
                  <div className="num text-left text-[13px] text-ink2">
                    {st.at ? st.at.toISOString().slice(0, 10) : "—"}
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>

          {/* الوثائق */}
          <div className="mt-10 flex items-end justify-between border-b border-ink pb-2">
            <h2 className="font-display text-[26px] font-bold text-ink">قائمة المستندات التجارية</h2>
            <span className="num text-[13px] text-kraft">
              {docsDone}/{s.docs.length} سارية · رسوم {usd(docFees)}
            </span>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="manifest min-w-[720px]">
              <thead>
                <tr>
                  <th>الوثيقة</th>
                  <th>الرقم</th>
                  <th>الجهة الصادرة</th>
                  <th>الصلاحية</th>
                  <th>الحالة</th>
                  <th>الرسوم</th>
                </tr>
              </thead>
              <tbody>
                {s.docs.map((d, i) => {
                  const st = DOC_STATUS[d.statusAr] ?? DOC_STATUS.pending;
                  return (
                    <Reveal as="tr" key={d.id} delay={i * 45}>
                      <td>
                        <span className={d.mandatory ? "font-semibold" : "text-ink2"}>{d.typeAr}</span>
                        {!d.mandatory && <span className="mr-2 text-[11px] text-kraft">اختيارية</span>}
                      </td>
                      <td className="num text-[13px]">{d.numberAr ?? "—"}</td>
                      <td className="text-[13px] text-ink2">{d.issuerAr ?? "—"}</td>
                      <td className="num text-[13px]">
                        {d.expiry ? d.expiry.toISOString().slice(0, 10) : "—"}
                      </td>
                      <td>
                        <span className={`border px-2 py-[3px] text-[11.5px] ${st.tone}`}>{st.l}</span>
                      </td>
                      <td className="num text-[13px]">{d.feeUsd ? usd(d.feeUsd) : "—"}</td>
                    </Reveal>
                  );
                })}
              </tbody>
            </table>
          </div>

          {docsMissing.length > 0 && (
            <div className="mt-5 border-r-4 border-stamp bg-stamp/8 p-4">
              <div className="doc-label text-stamp">ACTION REQUIRED · قبل الوصول</div>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink2">
                {docsMissing.map((d) => d.typeAr).join("، ")} — يجب إغلاقها قبل معاينة الجمارك، وإلا تحوّلت إلى
                تخزين وديموريج بمعدل {usd(s.lane?.demurragePerDay ?? 0)} يومياً بعد المهلة المجانية.
              </p>
            </div>
          )}
        </div>

        {/* الريل اللاصق */}
        <aside className="space-y-5 lg:sticky lg:top-32 lg:self-start">
          <div className="border-2 border-ink bg-card p-5">
            <div className="doc-label">FILE SUMMARY</div>
            <div className="mt-4 space-y-3.5">
              {[
                { l: "القيمة الفواتيرية", v: usd(s.valueUsd) },
                { l: "المسار", v: s.lane ? `${s.lane.code}` : "—", s: s.lane ? `${s.lane.originCityAr} ← ${s.lane.destCityAr}` : "" },
                { l: "الوصول المتوقع", v: s.eta.toISOString().slice(0, 10), s: `المغادرة ${s.etd.toISOString().slice(0, 10)}` },
                { l: "التأخير الحالي", v: `${s.delayDays} يوم`, s: delay ? usd(delay.total) + " كلفة" : "", danger: s.delayDays > 0 },
                { l: "انبعاثات CO₂", v: `${s.co2Tonne} طن` },
              ].map((x) => (
                <div key={x.l} className="border-b border-rule pb-3">
                  <div className="text-[12.5px] text-kraft">{x.l}</div>
                  <div className={`num text-[21px] font-semibold ${x.danger ? "text-stamp" : "text-port"}`}>{x.v}</div>
                  {x.s && <div className="text-[12px] text-kraft">{x.s}</div>}
                </div>
              ))}
            </div>
          </div>

          {risk && (
            <div className="border border-ink/30 bg-card p-5">
              <div className="flex items-center justify-between">
                <span className="doc-label">ROUTE RISK</span>
                <span className="num text-[18px] font-semibold text-stamp">{risk.score.toFixed(0)}</span>
              </div>
              <div className="mt-3 space-y-2">
                {risk.components.slice(0, 4).map((c) => (
                  <div key={c.key} className="flex items-center gap-2">
                    <span className="w-28 text-[12px] text-ink2">{c.labelAr}</span>
                    <div className="flex-1">
                      <Bar value={c.value} tone={c.value > 60 ? "stamp" : c.value > 35 ? "kraft" : "verd"} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 border-t border-rule pt-2 text-[12.5px] text-kraft">
                {s.lane?.carrierAr} · {modeAr[s.lane?.mode as Mode]} · {s.lane?.transitDays} يوم
              </div>
            </div>
          )}

          <div className="border border-ink/30 bg-paper2/70 p-5 text-[13.5px] leading-relaxed text-ink2">
            <div className="doc-label mb-2">NEXT ACTIONS</div>
            · أغلق الوثائق الناقصة قبل المعاينة
            <br />· راقب {s.lane?.freeTimeDays} أيام مهلة تفريغ عند الوصول
            <br />· جهّز سداد الرسوم خلال 3 أيام من الإخطار
            <div className="mt-3 flex flex-wrap gap-2">
              <Link href="/calculator" className="border border-port px-3 py-1.5 text-[12.5px] text-port hover:bg-port hover:text-paper">
                احسب كلفة التأخير
              </Link>
              <Link href="/translate" className="border border-stamp px-3 py-1.5 text-[12.5px] text-stamp hover:bg-stamp hover:text-paper">
                اتفاوض على الموعد
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {/* بقية الشحنات */}
      <div className="mt-14 border-t-2 border-ink pt-6">
        <div className="doc-label mb-3">OTHER FILES · ملفات أخرى</div>
        <div className="grid gap-4 md:grid-cols-3">
          {all
            .filter((x) => x.ref !== s.ref)
            .map((x) => (
              <Link
                key={x.ref}
                href={`/shipment/${x.ref}`}
                className="border border-ink/25 bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-stamp"
              >
                <div className="num text-[12px] text-stamp">{x.ref}</div>
                <div className="mt-1 font-semibold">{x.productTitleAr}</div>
                <div className="mt-2 flex items-center justify-between text-[13px] text-kraft">
                  <span>{x.statusAr}</span>
                  <span className="num">{usd(x.valueUsd)}</span>
                </div>
                <div className="mt-2">
                  <Bar value={(x.currentStep / 8) * 100} tone={x.delayDays > 0 ? "stamp" : "port"} />
                </div>
              </Link>
            ))}
        </div>
      </div>
    </main>
  );
}
