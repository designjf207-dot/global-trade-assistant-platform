import { NextResponse } from "next/server";
import { db } from "@/db";
import { rfqs, quotes, suppliers, lanes, products, hsCodes } from "@/db/schema";
import { landedCost, matchHs, usd } from "@/lib/engine";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

/** إنشاء طلب عروض موحّد + توليد العروض وتوحيد معايير المقارنة */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const query = String(body.query ?? "سماعات لاسلكية").trim();
  const qty = Math.max(1, Number(body.qty ?? 5000));
  const destCountryAr = String(body.destCountryAr ?? "مصر");
  const incoterm = String(body.incoterm ?? "FOB").toUpperCase().slice(0, 6);

  const [supRows, prodRows, hsRows, laneRows] = await Promise.all([
    db.select().from(suppliers),
    db.select().from(products),
    db.select().from(hsCodes),
    db.select().from(lanes),
  ]);

  const hs = matchHs(query, hsRows, prodRows);
  const product = prodRows.find((p) => (hs ? p.hsCode === hs.row.code : false)) ?? prodRows[0];
  const lane = laneRows.find((l) => l.destCountryAr === destCountryAr && l.mode === "sea") ?? laneRows[0];
  const refPrice = product?.refPriceUsd ?? 6;

  const count = await db.select().from(rfqs);
  const ref = `RFQ-${2600 + count.length + 1}`;

  const [rfq] = await db
    .insert(rfqs)
    .values({
      ref,
      productTitleAr: product?.titleAr ?? query,
      hsCode: hs?.row.code ?? product?.hsCode ?? "—",
      qty,
      unitAr: product?.unitAr ?? "وحدة",
      destCountryAr,
      incoterm,
      statusAr: "مفتوح — بانتظار رد الموردين",
    })
    .returning();

  // الموردون المرشحون: ترتيب حسب الدرجة ثم توليد عرض محسوب
  const minFactor = Math.min(...supRows.map((s) => s.priceFactor));
  const { scoreSupplier } = await import("@/lib/engine");
  const ranked = supRows
    .map((s) => ({ s, sc: scoreSupplier(s, product?.categoryAr ?? "إلكترونيات استهلاكية", qty, minFactor).total }))
    .sort((a, b) => b.sc - a.sc)
    .slice(0, 6);

  const offers = await Promise.all(
    ranked.map(async ({ s }) => {
      const unitPrice = Number((refPrice * s.priceFactor * (0.97 + ((s.id * 17) % 7) / 100)).toFixed(2));
      const [q] = await db
        .insert(quotes)
        .values({
          rfqId: rfq.id,
          supplierId: s.id,
          priceUsd: unitPrice,
          moq: s.moq,
          leadTimeDays: s.leadTimeDays,
          incoterm,
          sampleDays: Math.max(2, Math.round(s.leadTimeDays / 4)),
          noteAr: s.verified ? `موثّق — ${s.auditAr ?? "فحص ميداني"}` : "غير مُتحقق — يُنصح بفحص قبل الشحن",
        })
        .returning();
      const landed = landedCost({
        unitPriceUsd: unitPrice,
        qty,
        totalWeightKg: qty * (product?.weightKg ?? 0.2),
        totalCbm: qty * (product?.cbm ?? 0.0006),
        dutyPct: hs?.row.dutyPct ?? 10,
        vatPct: hs?.row.vatPct ?? 14,
        incoterm,
        lane,
        inspectionUsd: s.verified ? 0 : 165,
        docsUsd: 45,
      });
      return {
        id: q.id,
        supplier: {
          id: s.id,
          nameAr: s.nameAr,
          nameEn: s.nameEn,
          cityAr: s.cityAr,
          countryAr: s.countryAr,
          verified: s.verified,
          rating: s.rating,
          onTimePct: s.onTimePct,
          moq: s.moq,
          leadTimeDays: s.leadTimeDays,
        },
        priceUsd: unitPrice,
        moq: s.moq,
        leadTimeDays: s.leadTimeDays,
        incoterm,
        sampleDays: Math.max(2, Math.round(s.leadTimeDays / 4)),
        noteAr: s.verified ? `موثّق — ${s.auditAr ?? "فحص ميداني"}` : "غير مُتحقق — يُنصح بفحص قبل الشحن",
        goodsUsd: Math.round(unitPrice * qty),
        landedPerUnit: Number(landed.perUnit.toFixed(3)),
        landedTotal: Math.round(landed.total),
        surprisePct: Number(landed.surprisePct.toFixed(1)),
        layers: landed.layers.map((l) => ({ key: l.key, labelAr: l.labelAr, value: Math.round(l.value), surprise: l.surprise })),
      };
    }),
  );

  offers.sort((a, b) => a.landedTotal - b.landedTotal);

  return NextResponse.json({
    rfq: { ...rfq, productTitleAr: product?.titleAr ?? query },
    lane: { code: lane.code, label: `${lane.originCityAr} ← ${lane.destCityAr}`, transitDays: lane.transitDays, carrierAr: lane.carrierAr },
    hs: hs?.row ?? null,
    offers,
    summary: {
      spread: offers.length > 1 ? Math.round(((offers[offers.length - 1].landedTotal - offers[0].landedTotal) / offers[0].landedTotal) * 100) : 0,
      best: offers[0] ? { nameAr: offers[0].supplier.nameAr, perUnit: offers[0].landedPerUnit, total: offers[0].landedTotal, label: usd(offers[0].landedTotal) } : null,
      worstSpreadUsd: offers.length > 1 ? offers[offers.length - 1].landedTotal - offers[0].landedTotal : 0,
    },
  });
}
