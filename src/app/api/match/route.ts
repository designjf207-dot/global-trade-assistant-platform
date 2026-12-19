import { NextResponse } from "next/server";
import { allHs, allProducts, allLanes, allPhrases } from "@/lib/queries";
import { matchHs, rankPhrases, modeAr, type Mode } from "@/lib/engine";

export const dynamic = "force-dynamic";

/** مطابقة رمز النظام المنسق */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const query = (url.searchParams.get("q") ?? "").trim();
  const kind = url.searchParams.get("kind") ?? "hs";

  if (kind === "phrases") {
    const list = await allPhrases();
    const ranked = rankPhrases(list, query, 6);
    return NextResponse.json({
      kind: "phrases",
      count: list.length,
      results: ranked.map(({ p, score }) => ({ ...p, score })),
    });
  }

  if (kind === "lanes") {
    const lanes = await allLanes();
    return NextResponse.json({
      kind: "lanes",
      lanes: lanes.map((l) => ({
        ...l,
        modeAr: modeAr[l.mode as Mode],
        label: `${l.originCityAr} ← ${l.destCityAr}`,
      })),
    });
  }

  const [hs, products] = await Promise.all([allHs(), allProducts()]);
  const m = matchHs(query, hs, products);
  return NextResponse.json({
    kind: "hs",
    query,
    match: m
      ? { ...m.row, how: m.how, confidence: m.confidence }
      : { code: "—", headingAr: "لم يُطابَق رمز", descriptionAr: "جرّب وصفاً أدق", dutyPct: 10, vatPct: 14, restricted: false, noteAr: null, how: "—", confidence: 0 },
    all: hs,
  });
}
