import Link from "next/link";
import { allShipments, allLanes, allSuppliers, allProducts, allHs } from "@/lib/queries";
import { landedCost, routeRiskIndex, modeAr, usd, num, type Mode } from "@/lib/engine";
import { Reveal, Bar } from "@/components/ui";

export const dynamic = "force-dynamic";

const STEPS = [
  { n: "01", t: "اكتشف", d: "صوّر المنتج أو اكتب اسمه — نُطابق رمز النظام المنسق ونرشّح الموردين بدرجة مفصّلة لكل معيار." },
  { n: "02", t: "قارن", d: "عروض موحّدة على مسطرة واحدة: السعر، الحد الأدنى، مدة التوريد، شروط الدفع، ثم الكلفة عند باب المستودع." },
  { n: "03", t: "اطلب عرضاً موحّداً", d: "نموذج واحد يذهب إلى المرشحين، ويُعاد معبّأً في جدول مقارنة قابل للفرز." },
  { n: "04", t: "احسب الحقيقة", d: "شحن + تأمين + جمارك + ضريبة + تخليص + رأس المال + احتياطي المفاجآت — لا سعر معلن فقط." },
  { n: "05", t: "اختر المسار", d: "بحر أو جواز أو سكة حديد: كل يوم إضافي له سعر، وكل مسار له مؤشر مخاطر." },
  { n: "06", t: "نظّم الوثائق", d: "قائمة تحقق بتواريخ صلاحية: منشأ، فاتورة، بوليصة، فحص، مطابقة — والناقص يظهر بالأحمر." },
  { n: "07", t: "تابع وتفاوض", d: "خط زمني للشحنة، وطاولة تفاوض ثنائية اللغة بأفضل ثلاث عبارات لكل موقف." },
];

const REVENUE = [
  { k: "اشتراكات التجار", p: "45٪", d: "خطط شهرية حسب عدد طلبات العروض والمستخدمين والفروع" },
  { k: "رسوم الصفقات المكتملة", p: "25٪", d: "نسبة صغيرة من قيمة الصفقة عند التسليم — لا رسوم على المحاولة" },
  { k: "التحقق والتوثيق", p: "18٪", d: "فحص مصنع ميداني، عينة مخبرية، توثيق سجل تجاري، فحص قبل الشحن" },
  { k: "عمولات الشحن والتخليص", p: "12٪", d: "إحالة لشركات شحن وتخليص معتمدة على مسارات موثقة" },
];

export default async function Home() {
  const [ships, lanes, sups, prods, hs] = await Promise.all([
    allShipments(),
    allLanes(),
    allSuppliers(),
    allProducts(),
    allHs(),
  ]);

  const product = prods[0];
  const lane0 = lanes[0];
  const demo = landedCost({
    unitPriceUsd: product.refPriceUsd,
    qty: 12000,
    totalWeightKg: 12000 * product.weightKg,
    totalCbm: 12000 * product.cbm,
    dutyPct: hs.find((h) => h.code === product.hsCode)?.dutyPct ?? 5,
    vatPct: 14,
    incoterm: "FOB",
    lane: lane0,
    inspectionUsd: 165,
    docsUsd: 45,
  });
  const maxLayer = Math.max(...demo.layers.map((l) => l.value));
  const avgDelay = lanes.reduce((a, b) => a + b.customsDelayDays, 0) / lanes.length;

  return (
    <main>
      {/* ═══ الغلاف: وصفحة وثيقة غير متماثلة ═══ */}
      <section className="mx-auto max-w-[1400px] px-5 pt-10 md:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_1.25fr]">
          <div>
            <div className="flex items-center gap-3 border-b border-ink pb-2">
              <span className="doc-label">DOC · GB-2026-01</span>
              <span className="doc-label">ISSUED CAIRO</span>
              <span className="doc-label mr-auto text-stamp">SIGNED · موثّق</span>
            </div>

            <h1 className="mt-6 font-display text-[42px] font-bold leading-[1.06] text-port md:text-[62px]">
              لا سوق إلكتروني آخر.
              <span className="mt-1 block text-ink">مساعد تجاري يمشي معك</span>
              <span className="relative inline-block">
                من الصورة حتى الإفراج الجمركي.
                <span className="stamp stamp-in pointer-events-none absolute -top-10 left-0 hidden px-2 py-1 text-[10px] md:block">
                  landed cost
                </span>
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-[16.5px] leading-[1.85] text-ink2">
              تاجر في مصر يريد استيراد منتجاً من الصين: يكتبه أو يصوّره، فيتولّى الجسر اكتشاف الموردين، وتوحيد
              عروض الأسعار، وحساب الشحن والجمارك والضرائب، ومقارنة خيارات النقل، وتنظيم المستندات، ومتابعة الشحنة،
              والتفاوض مع المورد بلغته.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/discover"
                className="bg-stamp px-6 py-3.5 text-[15px] font-semibold text-paper transition-colors hover:bg-port"
              >
                ابدأ باكتشاف الموردين ←
              </Link>
              <Link
                href="/calculator"
                className="border-2 border-port px-6 py-3.5 text-[15px] font-semibold text-port transition-colors hover:bg-port hover:text-paper"
              >
                احسب الكلفة الحقيقية
              </Link>
            </div>

            <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-ink pt-5 sm:grid-cols-4">
              {[
                { v: num(sups.filter((s) => s.verified).length) + "/" + num(sups.length), l: "موردون موثّكون" },
                { v: num(lanes.length), l: "مسار مسجل" },
                { v: avgDelay.toFixed(1), l: "يوم تأخير جمركي متوسط" },
                { v: usd(demo.total), l: "كلفة 12,000 قطعة عند الباب" },
              ].map((s) => (
                <div key={s.l}>
                  <dt className="num text-[26px] font-semibold leading-none text-port">{s.v}</dt>
                  <dd className="mt-1.5 text-[12.5px] leading-tight text-kraft">{s.l}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* البيان الحي */}
          <div className="relative">
            <div className="flex items-center justify-between border-b-2 border-ink pb-2">
              <span className="font-mono text-[11px] tracking-[0.2em] text-ink">CARGO MANIFEST — LIVE</span>
              <span className="flex items-center gap-2 text-[11px] text-stamp">
                <span className="inline-block h-2 w-2 animate-pulse bg-stamp" />
                محدّث الآن
              </span>
            </div>
            <div className="overflow-x-auto bg-card/70">
              <table className="manifest min-w-[640px]">
                <thead>
                  <tr>
                    <th>البيان</th>
                    <th>السلعة</th>
                    <th>المسار</th>
                    <th>الوصول</th>
                    <th>القيمة</th>
                    <th>الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {ships.map((s, i) => {
                    const pct = Math.round((s.currentStep / 8) * 100);
                    return (
                      <Reveal as="tr" key={s.ref} delay={i * 70}>
                        <td className="num text-[12.5px] text-port">{s.ref}</td>
                        <td>
                          <div className="font-medium">{s.productTitleAr}</div>
                          <div className="num text-[11px] text-kraft">
                            {num(s.qty)} {s.unitAr} · HS {s.hsCode}
                          </div>
                        </td>
                        <td className="text-[13px] text-ink2">
                          {s.lane ? `${s.lane.originCityAr} ← ${s.lane.destCityAr}` : "—"}
                          <div className="num text-[11px] text-kraft">{s.lane?.code}</div>
                        </td>
                        <td className="num text-[12.5px]">{s.eta.toISOString().slice(0, 10)}</td>
                        <td className="num text-[13px]">{usd(s.valueUsd)}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[12.5px] ${s.delayDays > 0 ? "text-stamp" : "text-verd"}`}
                            >
                              {s.statusAr}
                            </span>
                          </div>
                          <div className="mt-1.5 w-24">
                            <Bar value={pct} tone={s.delayDays > 0 ? "stamp" : "port"} />
                          </div>
                        </td>
                      </Reveal>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink px-1 pt-3">
              <span className="doc-label">3 shipments in transit · 1 awaiting clearance</span>
              <Link href="/shipment/GS-26-00418" className="text-[13px] font-semibold text-stamp hover:underline">
                افتح ملف الشحنة ←
              </Link>
            </div>
            <div className="stamp pointer-events-none absolute -top-11 left-2 hidden bg-paper/70 px-3 py-1.5 text-[11px] lg:block">
              customs · cleared
            </div>
          </div>
        </div>
      </section>

      {/* ═══ شريط المسارات فوق صورة الميناء ═══ */}
      <section className="relative mt-16 overflow-hidden border-y-2 border-ink">
        <img
          src="images/port.jpg"
          alt="محطة حاويات عند الفجر"
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-deep/95 via-deep/75 to-port/40" />
        <div className="relative mx-auto max-w-[1400px] px-5 py-14 text-paper md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="doc-label text-paper/60">LANE BOARD · لوحة المسارات</div>
              <h2 className="mt-2 max-w-2xl font-display text-[30px] font-bold leading-tight md:text-[42px]">
                كل يوم تأخير له سعر. كل مسار له مؤشر مخاطر.
              </h2>
            </div>
            <p className="max-w-md text-[14.5px] leading-relaxed text-paper/75">
              نقارن البحر بالجواز والسكة الحديدية على ثلاثية: الكلفة، زمن العبور، ونسبة الالتزام بالموعد — ثم
              نضيف تكلفة التأخير المتوقعة على كل مسار.
            </p>
          </div>

          <div className="mt-10 overflow-x-auto">
            <table className="manifest min-w-[900px]">
              <thead>
                <tr className="[&>th]:border-b [&>th]:border-paper/40 [&>th]:text-paper/60">
                  <th>الرمز</th>
                  <th>المسار</th>
                  <th>الوسيلة</th>
                  <th>الناقل</th>
                  <th>أيام العبور</th>
                  <th>الالتزام</th>
                  <th>مؤشر المخاطر</th>
                  <th>المخاطر</th>
                </tr>
              </thead>
              <tbody>
                {lanes.map((l, i) => {
                  const r = routeRiskIndex(l);
                  return (
                    <Reveal as="tr" key={l.code} delay={i * 45}>
                      <td className="num text-[12.5px] text-paper">{l.code}</td>
                      <td className="whitespace-nowrap text-[14px] text-paper">
                        {l.originCityAr} ← {l.destCityAr}
                      </td>
                      <td className="text-[13px] text-paper/75">{modeAr[l.mode as Mode]}</td>
                      <td className="text-[13px] text-paper/65">{l.carrierAr}</td>
                      <td className="num text-[15px] font-semibold text-paper">{l.transitDays}</td>
                      <td className="num text-[13px] text-paper/80">{l.reliabilityPct}٪</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <span className="num w-8 text-[14px] text-paper">{r.score.toFixed(0)}</span>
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
                      </td>
                      <td className="w-40">
                        <Bar
                          value={r.score}
                          tone={r.band === "منخفض" ? "verd" : r.band === "متوسط" ? "kraft" : "stamp"}
                        />
                      </td>
                    </Reveal>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ═══ سلّم الكلفة الحقيقية — اللحظة ═══ */}
      <section className="mx-auto max-w-[1400px] px-5 py-16 md:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <div className="doc-label">FEATURE 01 · LADDER</div>
            <h2 className="mt-2 font-display text-[34px] font-bold leading-tight text-port md:text-[46px]">
              السعر الذي تظنه 4.20$ صار 6.90$ عند باب المستودع.
            </h2>
            <p className="mt-5 text-[15.5px] leading-[1.9] text-ink2">
              سلّم الكلفة الحقيقية يفتح كل طبقة بين سعر المصنع والسعر النهائي: الشحن، التأمين، الرسوم، الضريبة،
              التخليص، النقل الداخلي، تكلفة رأس المال، ثم ما لا يُعلن عادةً — التأخير والتخزين وتصحيح البيان.
            </p>
            <div className="mt-6 border-r-4 border-stamp bg-card px-5 py-4">
              <div className="doc-label text-stamp">SURPRISE SHARE</div>
              <div className="num mt-1 text-[46px] font-semibold leading-none text-stamp">
                {demo.surprisePct.toFixed(0)}٪
              </div>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink2">
                من الكلفة الكلية في هذه الشحنة ليست «سعراً» بل ظروف: فحص وتوثيق، تأخير متوقع، وتصحيح بيان.
              </p>
            </div>
            <Link
              href="/calculator"
              className="mt-6 inline-block border-2 border-ink px-5 py-3 text-[14.5px] font-semibold transition-colors hover:bg-ink hover:text-paper"
            >
              جرّب السلّم على منتجك ←
            </Link>
          </div>

          <div className="bg-card p-6 shadow-[0_1px_0_rgba(21,24,28,.2)]">
            <div className="flex items-baseline justify-between border-b border-ink pb-2">
              <span className="font-mono text-[11px] tracking-[0.18em]">LANDED COST LADDER</span>
              <span className="num text-[13px] text-kraft">
                {product.titleAr} · {num(12000)} {product.unitAr}
              </span>
            </div>
            <div className="mt-5 space-y-3">
              {demo.layers.map((l, i) => (
                <Reveal key={l.key} delay={i * 60}>
                  <div className="flex items-center gap-3">
                    <span className="w-44 shrink-0 text-[13px] leading-tight text-ink2 sm:w-56">{l.labelAr}</span>
                    <div className="flex-1">
                      <div className="h-[18px] w-full bg-paper2">
                        <div
                          className={`h-full transition-all duration-700 ${l.surprise ? "bg-stamp" : "bg-port"}`}
                          style={{ width: `${Math.max(1.5, (l.value / maxLayer) * 100)}%` }}
                        />
                      </div>
                    </div>
                    <span
                      className={`num w-24 shrink-0 text-left text-[13.5px] ${l.surprise ? "text-stamp" : "text-ink"}`}
                    >
                      {usd(l.value)}
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
            <div className="mt-5 flex items-center justify-between border-t-2 border-ink pt-3">
              <span className="text-[14px] font-semibold">الكلفة عند الباب</span>
              <span className="num text-[24px] font-semibold text-port">{usd(demo.total)}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-[13px] text-kraft">
              <span>لكل قطعة</span>
              <span className="num">${(demo.total / 12000).toFixed(2)} بدل $4.20</span>
            </div>
            <div className="stamp mt-4 inline-block px-3 py-1.5 text-[12px]">
              المفاجآت {demo.surprisePct.toFixed(0)}٪ · {usd(demo.surprise)}
            </div>
          </div>
        </div>
      </section>

      {/* ═══ كيف يعمل ═══ */}
      <section className="border-y-2 border-ink bg-paper2/60">
        <div className="mx-auto max-w-[1400px] px-5 py-16 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-4">
            <h2 className="font-display text-[32px] font-bold text-port md:text-[42px]">سبعة مسارات في رحلة واحدة</h2>
            <span className="doc-label">PROCESS · 01—07</span>
          </div>
          <ol className="mt-8 grid gap-x-12 md:grid-cols-2">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.n} delay={i * 60} className="flex gap-5 border-b border-rule py-5">
                <span className="num text-[30px] font-light leading-none text-stamp">{s.n}</span>
                <span>
                  <span className="block font-display text-[21px] font-bold text-ink">{s.t}</span>
                  <span className="mt-1 block text-[14.5px] leading-relaxed text-ink2">{s.d}</span>
                </span>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ═══ الميزات ═══ */}
      <section className="mx-auto max-w-[1400px] px-5 py-16 md:px-8">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-4">
          <h2 className="font-display text-[32px] font-bold text-port md:text-[42px]">
            ميزات لم يسبق لها نظير — وكلها تُوفّر مالاً
          </h2>
          <span className="doc-label">UNCOMMON · VALUE-BEARING</span>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              t: "محاكي «ماذا لو تأخرت؟»",
              d: "منزلق واحد: عدد أيام التأخير → ديموريج، تخزين، تمويل، فرصة بيع ضائعة، ونسبة المرتجعات المتزايدة.",
              href: "/calculator",
              tag: "مالي",
            },
            {
              t: "مؤشر مخاطر المسار RRI",
              d: "خمسة مكونات مرجّحة: تأخير جمركي، سياسات، تقلب عملة، نزاع بحري، طقس — يُقارن بين المسارات قبل الحجز.",
              href: "/calculator",
              tag: "تشغيلي",
            },
            {
              t: "مطابق رمز النظام المنسق",
              d: "اكتب «سماعات لاسلكية» فيخرج رقم 8518.30 والنسبة والضريبة وشرط المطابقة — قبل أن يرفض الجمرك السلعة.",
              href: "/calculator",
              tag: "جمركي",
            },
            {
              t: "حصيلة الصفقة P&L",
              d: "سعر البيع مقابل الكلفة الأرضية بعد خصم العيوب والمرتجعات — هل تربح فعلاً أم تبيع بخسارة صامتة.",
              href: "/calculator",
              tag: "ربحية",
            },
            {
              t: "طاولة التفاوض ثنائية اللغة",
              d: "وضع موقفك بالعربية، فتُقترح عليك أفضل ثلاث عبارات بالإنجليزية والصينية مع نبرة الاستخدام.",
              href: "/translate",
              tag: "لغة",
            },
            {
              t: "سجل الفحص والتوثيق كدخل",
              d: "فحص مصنع ميداني، عينة مخبرية، توثيق سجل تجاري — خدمات مدفوعة بمواعيد تسليم واضحة.",
              href: "/discover",
              tag: "تحقق",
            },
          ].map((f, i) => (
            <Reveal key={f.t} delay={i * 60}>
              <Link
                href={f.href}
                className="group flex h-full flex-col border border-ink/25 bg-card p-6 transition-all hover:-translate-y-1 hover:border-stamp hover:shadow-[6px_6px_0_rgba(196,64,42,.18)]"
              >
                <span className="doc-label">{f.tag}</span>
                <span className="mt-3 font-display text-[22px] font-bold leading-snug text-port group-hover:text-stamp">
                  {f.t}
                </span>
                <span className="mt-2.5 flex-1 text-[14.5px] leading-relaxed text-ink2">{f.d}</span>
                <span className="mt-4 text-[13px] font-semibold text-stamp">افتح ←</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ الفرصة + النموذج الاقتصادي ═══ */}
      <section className="relative overflow-hidden border-y-2 border-ink">
        <img src="images/fair.jpg" alt="صالة معارض تجارية" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-paper/90" />
        <div className="relative mx-auto grid max-w-[1400px] gap-12 px-5 py-16 md:px-8 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <div className="doc-label">THE OPPORTUNITY · DHL BRIEF</div>
            <blockquote className="mt-4 border-r-4 border-stamp pr-5">
              <p className="font-display text-[26px] leading-[1.7] text-ink md:text-[32px]">
                «تعقيدات الشحن والجمارك والتكاليف والمرتجعات من أبرز العوائق أمام التجارة العابرة للحدود.»
              </p>
              <cite className="mt-3 block text-[13.5px] not-italic text-kraft">— تقرير DHL حول التجارة العابرة للحدود</cite>
            </blockquote>
            <p className="mt-6 max-w-xl text-[15.5px] leading-[1.9] text-ink2">
              كل عائق ذكره التقرير تحوّل هنا إلى أداة: التعقيد → مطابق رمز وقائمة وثائق؛ التكاليف → سلّم كلفة أرضي؛
              المرتجعات → بند في حصيلة الصفقة؛ والتأخير → محاكل مُكلّف ومؤشر مخاطر. المنصة لا تبيع «وصفاً»، بل
              تُزيل البنود التي كانت تخصم من ربحك صامتة.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { n: "21٪", l: "من الكلفة يذهب لبنود غير معلنة في المتوسط" },
                { n: "3.5٪", l: "نسبة المرتجعات المعتمدة في الحساب" },
                { n: "14٪", l: "تكلفة رأس المال السنوية على المخزون" },
              ].map((x) => (
                <div key={x.l} className="border-t-2 border-ink pt-3">
                  <div className="num text-[34px] font-semibold leading-none text-stamp">{x.n}</div>
                  <div className="mt-2 text-[13px] leading-snug text-ink2">{x.l}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card p-7">
            <div className="flex items-baseline justify-between border-b border-ink pb-2">
              <span className="font-mono text-[11px] tracking-[0.18em]">REVENUE LEDGER</span>
              <span className="doc-label">4 streams</span>
            </div>
            <table className="manifest mt-3">
              <thead>
                <tr>
                  <th>مصدر الدخل</th>
                  <th>الحصة</th>
                  <th>الآلية</th>
                </tr>
              </thead>
              <tbody>
                {REVENUE.map((r) => (
                  <tr key={r.k}>
                    <td className="font-semibold">{r.k}</td>
                    <td className="num text-[17px] text-stamp">{r.p}</td>
                    <td className="text-[13.5px] text-ink2">{r.d}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-5 border border-ink/30 bg-paper2/70 p-4 text-[13.5px] leading-relaxed text-ink2">
              من يدفع: المستوردون والمصدرون والمصانع والموزعون وشركات الخدمات اللوجستية — كلٌّ حسب ما يُفيد
              طرفه الآخر في الصفقة.
            </div>
          </div>
        </div>
      </section>

      {/* ═══ نداء أخير ═══ */}
      <section className="mx-auto max-w-[1400px] px-5 py-20 text-center md:px-8">
        <div className="doc-label">START A FILE</div>
        <h2 className="mx-auto mt-3 max-w-3xl font-display text-[34px] font-bold leading-tight text-port md:text-[52px]">
          افتح ملفاً واحداً وابدأ من المنتج الذي في يدك الآن.
        </h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/discover" className="bg-stamp px-7 py-4 text-[15.5px] font-semibold text-paper hover:bg-port">
            اكتشف الموردين
          </Link>
          <Link href="/calculator" className="border-2 border-port px-7 py-4 text-[15.5px] font-semibold text-port hover:bg-port hover:text-paper">
            احسب الكلفة الحقيقية
          </Link>
          <Link href="/translate" className="border-2 border-ink px-7 py-4 text-[15.5px] font-semibold hover:bg-ink hover:text-paper">
            طاولة التفاوض
          </Link>
        </div>
      </section>
    </main>
  );
}
