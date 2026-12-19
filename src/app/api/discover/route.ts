import { NextResponse } from "next/server";
import { allSuppliers, allProducts, allHs, allLanes } from "@/lib/queries";
import { matchHs, scoreSupplier, landedCost, freightCost, modeAr, type Mode } from "@/lib/engine";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const query = (url.searchParams.get("query") ?? "سماعات").trim();
  const qty = Math.max(1, Number(url.searchParams.get("qty") ?? 5000));
  const destCountry = url.searchParams.get("dest") ?? "مصر";
  const mode = (url.searchParams.get("mode") ?? "sea") as Mode;

  const [supRows, prodRows, hsRows, laneRows] = await Promise.all([
    allSuppliers(),
    allProducts(),
    allHs(),
    allLanes(),
  ]);

  const hs = matchHs(query, hsRows, prodRows);
  const product =
    prodRows.find((p) => (hs ? p.hsCode === hs.row.code : false)) ??
    prodRows.find((p) => `${p.keywordsAr} ${p.keywordsEn}`.toLowerCase().includes(query.toLowerCase())) ??
    null;

  const lane =
    laneRows.find((l) => l.mode === mode && l.destCountryAr === destCountry) ??
    laneRows.find((l) => l.destCountryAr === destCountry) ??
    laneRows[0];

  const factors = supRows.map((s) => s.priceFactor);
  const minFactor = Math.min(...factors);
  const refPrice = product?.refPriceUsd ?? 6;
  const category = product?.categoryAr ?? "إلكترونيات استهلاكية";
  const weightKg = product?.weightKg ?? 0.2;
  const cbm = product?.cbm ?? 0.0006;

  const rows = supRows
    .map((s) => {
      const { total, parts } = scoreSupplier(s, category, qty, minFactor);
      const unitPrice = Number((refPrice * s.priceFactor).toFixed(2));
      const insp = s.verified ? 0 : 165;
      const landed = landedCost({
        unitPriceUsd: unitPrice,
        qty,
        totalWeightKg: qty * weightKg,
        totalCbm: qty * cbm,
        dutyPct: hs?.row.dutyPct ?? 10,
        vatPct: hs?.row.vatPct ?? 14,
        incoterm: "FOB",
        lane,
        inspectionUsd: insp,
        docsUsd: 45,
      });
      return {
        id: s.id,
        nameAr: s.nameAr,
        nameEn: s.nameEn,
        countryAr: s.countryAr,
        cityAr: s.cityAr,
        gateAr: s.gateAr,
        verified: s.verified,
        auditAr: s.auditAr,
        rating: s.rating,
        reviews: s.reviews,
        moq: s.moq,
        leadTimeDays: s.leadTimeDays,
        incotermsAr: s.incotermsAr,
        paymentAr: s.paymentAr,
        onTimePct: s.onTimePct,
        responseRate: s.responseRate,
        qualityPct: s.qualityPct,
        exportPct: s.exportPct,
        tagsAr: s.tagsAr,
        score: Math.round(total),
        parts,
        unitPrice,
        landedPerUnit: Number(landed.perUnit.toFixed(3)),
        landedTotal: Math.round(landed.total),
        surprisePct: Number(landed.surprisePct.toFixed(1)),
        fitsMoq: qty >= s.moq,
        fitsLead: s.leadTimeDays <= 30,
      };
    })
    .sort((a, b) => b.score - a.score);

  return NextResponse.json({
    query,
    qty,
    destCountry,
    mode,
    modeAr: modeAr[mode],
    product: product
      ? { titleAr: product.titleAr, titleEn: product.titleEn, hsCode: product.hsCode, refPriceUsd: product.refPriceUsd, unitAr: product.unitAr, weightKg, cbm }
      : { titleAr: query, titleEn: query, hsCode: hs?.row.code ?? "—", refPriceUsd: refPrice, unitAr: "وحدة", weightKg, cbm },
    hs: hs
      ? { ...hs.row, how: hs.how, confidence: hs.confidence }
      : { code: "—", headingAr: "لم يُطابَق رمز", descriptionAr: "جرّب وصفاً أدق: نوع المنتج + المادة + الاستخدام", dutyPct: 10, vatPct: 14, restricted: false, noteAr: null, how: "—", confidence: 0 },
    lane: lane
      ? { code: lane.code, label: `${lane.originCityAr} ← ${lane.destCityAr}`, mode: lane.mode, modeAr: modeAr[lane.mode as Mode], transitDays: lane.transitDays, carrierAr: lane.carrierAr, reliabilityPct: lane.reliabilityPct, freightUsd: Math.round(freightCost(lane, qty * cbm, qty * weightKg)) }
      : null,
    suppliers: rows,
  });
}
