import DiscoverClient from "@/components/DiscoverClient";
import { SectionHead } from "@/components/ui";
import { allVerifications, allSuppliers } from "@/lib/queries";
import { usd } from "@/lib/engine";

export const dynamic = "force-dynamic";

export default async function DiscoverPage() {
  const [services, sups] = await Promise.all([allVerifications(), allSuppliers()]);
  const byId = new Map(sups.map((s) => [s.id, s]));

  return (
    <main className="mx-auto max-w-[1400px] px-5 py-10 md:px-8">
      <SectionHead
        index="MODULE 01"
        kicker="DISCOVERY · RFQ · NORMALIZED COMPARISON"
        title="اكتشاف الموردين وطلب العروض الموحّد"
        lead="اكتب اسم المنتج أو صِفه فيُطابَق رمز النظام المنسق، ثم تُرشَّح الموردين بدرجة مفصّلة لكل معيار — وبعدها يذهب نموذج عروض واحد إلى المرشحين ويُعاد مقارَناً بالكلفة عند باب المستودع لا بالسعر المعلن."
      />

      <DiscoverClient />

      {/* شريط التحقق والتوثيق */}
      <section className="relative mt-14 overflow-hidden border-y-2 border-ink">
        <img
          src="images/factory.jpg"
          alt="أرضية مصنع إلكترونيات"
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-deep/95 via-port/85 to-port/45" />
        <div className="relative grid gap-8 px-5 py-12 text-paper md:px-8 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <div className="doc-label text-paper/60">VERIFICATION DESK · مكتب التحقق</div>
            <h2 className="mt-2 max-w-lg font-display text-[30px] font-bold leading-tight md:text-[38px]">
              الموثوقية تُشترى بخدمة، لا بوصف.
            </h2>
            <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-paper/75">
              من {sups.filter((s) => s.verified).length} من أصل {sups.length} موردين فقط هم موثّقون — والبقية
              تظهر معلَّمة «غير متحقق» بجانب درجتها، لأن إخفاء المخاطرة ليس عرضاً. وكل خدمة تحقق لها سعر وموعد
              تسليم واضح.
            </p>
            <div className="mt-6 flex flex-wrap gap-6">
              {[
                { n: usd(sups.reduce((a, b) => a + b.reviews, 0)), l: "مراجعة تاجر على المنصة" },
                { n: `${Math.round(sups.reduce((a, b) => a + b.onTimePct, 0) / sups.length)}٪`, l: "متوسط الالتزام بالموعد" },
              ].map((x) => (
                <div key={x.l}>
                  <div className="num text-[30px] font-semibold leading-none">{x.n}</div>
                  <div className="mt-1 text-[12.5px] text-paper/70">{x.l}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-paper/95 p-5 text-ink">
            <div className="flex items-center justify-between border-b border-ink pb-2">
              <span className="font-mono text-[11px] tracking-[0.18em]">SERVICES · خدمات مدفوعة</span>
              <span className="doc-label">SLA</span>
            </div>
            <table className="manifest">
              <thead>
                <tr>
                  <th>الخدمة</th>
                  <th>المورد</th>
                  <th>الحالة</th>
                  <th>السعر</th>
                  <th>التسليم</th>
                </tr>
              </thead>
              <tbody>
                {services.map((v) => (
                  <tr key={v.id}>
                    <td className="text-[13.5px] font-medium">{v.serviceAr}</td>
                    <td className="text-[12.5px] text-kraft">{byId.get(v.supplierId)?.nameAr ?? "—"}</td>
                    <td>
                      <span
                        className={`border px-2 py-[2px] text-[11.5px] ${
                          v.statusAr === "مكتمل"
                            ? "border-verd text-verd"
                            : v.statusAr === "قيد التنفيذ"
                              ? "border-amber text-amber"
                              : "border-rule text-kraft"
                        }`}
                      >
                        {v.statusAr}
                      </span>
                    </td>
                    <td className="num text-[14px]">{usd(v.priceUsd)}</td>
                    <td className="num text-[13px]">{v.slaDays} يوم</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 border-r-2 border-stamp pr-3 text-[13px] leading-relaxed text-ink2">
              تقرير الفحص الميداني 12 نقطة يشمل: الترخيص التجاري، خط الإنتاج، سعة الطاقة، شهادات الجودة، ظروف
              التخزين، وسجل الطلبات السابقة — ويُرفق بصور موقّعة.
            </p>
          </div>
        </div>
      </section>

      <div className="mt-14 grid gap-6 border-t-2 border-ink pt-8 md:grid-cols-3">
        {[
          {
            t: "لماذا الدرجة المركّبة؟",
            d: "المورد الأرخص ليس الأفضل دائماً: وزّعنا المعيار على ستة عوامل — التصنيف، التحقق، السعر، سرعة التوريد، الحد الأدنى، والالتزام — لأن أيّ واحد منها وحده يكفي لاختراع صفقة خاسرة.",
          },
          {
            t: "لماذا الكلفة عند الباب؟",
            d: "لأن عرض 3.28$ قد يصير 7.10$ بعد الجمارك والفحص والتأخير، بينما عرض 4.53$ يصير 6.40$. الجدول يفرز بالكلفة الأرضية افتراضياً، لا بالسعر.",
          },
          {
            t: "لماذا طلب موحّد؟",
            d: "ستة موردين = ست معايير مختلفة إن أرسلتها رسائل. النموذج الموحّد يجبر الجميع على الإجابة بالكمية والشروط نفسها، فتصبح المقارنة ممكنة أصلاً.",
          },
        ].map((c) => (
          <div key={c.t}>
            <h3 className="font-display text-[20px] font-bold text-port">{c.t}</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-ink2">{c.d}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
