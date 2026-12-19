import CalculatorClient from "@/components/CalculatorClient";
import { SectionHead } from "@/components/ui";
import { allLanes, allProducts, allHs } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function CalculatorPage() {
  const [lanes, products, hsRows] = await Promise.all([allLanes(), allProducts(), allHs()]);
  const sea = lanes.find((l) => l.mode === "sea");
  const air = lanes.find((l) => l.mode === "air");
  return (
    <main className="mx-auto max-w-[1400px] px-5 py-10 md:px-8">
      <SectionHead
        index="MODULE 02"
        kicker="LANDED COST · DELAY SIMULATOR · RRI · HS MATCHER · P&L"
        title="الكلفة الحقيقية قبل أن تحجز"
        lead="السعر المعلن هو بداية الحساب فقط. هنا تفتح كل طبقة بين سعر المصنع وباب المستودع، ثم تسأل: كم يكلفني يوم تأخير؟ وأي وسيلة نقل أنسب؟ ورمز النظام المنسق ما هو؟ وهل تربح هذه الصفقة فعلاً بعد المرتجعات؟"
      />

      {/* شريط: سرعة الجواز مقابل ثمنه */}
      <section className="relative -mx-5 mb-10 overflow-hidden border-y-2 border-ink md:-mx-8">
        <img
          src="images/air.jpg"
          alt="تحميل بضائع على طائرة شحن"
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-deep/95 via-port/80 to-transparent" />
        <div className="relative flex flex-wrap items-end justify-between gap-6 px-5 py-10 text-paper md:px-8">
          <div className="max-w-xl">
            <div className="doc-label text-paper/60">MODE CHOICE · اختيار الوسيلة</div>
            <h2 className="mt-2 font-display text-[28px] font-bold leading-tight md:text-[36px]">
              الجواز يختصر {sea && air ? sea.transitDays - air.transitDays : 23} يوماً… ويضيف الضعف إلى فاتورة الشحن.
            </h2>
            <p className="mt-3 max-w-lg text-[14.5px] leading-relaxed text-paper/75">
              القرار ليس «أسرع أو أرخص» بل: كم يساوي اليوم الواحد في مشروعك؟ أضف إليه مؤشر مخاطر المسار ومهلة
              التفريغ، وستجد أن الإجابة تتغيّر مع كل شحنة.
            </p>
          </div>
          <div className="flex gap-8">
            {[sea, air].flatMap((x) => (x ? [x] : [])).map((l) => (
              <div key={l.code} className="border-t-2 border-paper/70 pt-3">
                <div className="doc-label text-paper/60">{l.mode === "air" ? "AIR · جواز" : "SEA · بحر"}</div>
                <div className="num mt-1 text-[34px] font-semibold leading-none">{l.transitDays}</div>
                <div className="text-[12px] text-paper/70">يوم حتى {l.destCityAr}</div>
                <div className="num mt-2 text-[13px] text-paper/85">
                  ${l.pricePerKg.toFixed(2)} / كجم · التزام {l.reliabilityPct}٪
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CalculatorClient lanes={lanes} products={products} hsRows={hsRows} />
    </main>
  );
}
