import { NextResponse } from "next/server";
import { db } from "@/db";
import { rfqs, quotes, suppliers, shipments, shipmentSteps, documents } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const kind = url.searchParams.get("kind") ?? "overview";

  if (kind === "rfq") {
    const all = await db.select().from(rfqs);
    const sups = await db.select().from(suppliers);
    const out = [];
    for (const r of all) {
      const qs = await db.select().from(quotes).where(eq(quotes.rfqId, r.id));
      out.push({
        ...r,
        quotes: qs.map((q) => ({ ...q, supplier: sups.find((s) => s.id === q.supplierId) ?? null })),
      });
    }
    return NextResponse.json({ kind: "rfq", rfqs: out });
  }

  if (kind === "shipment") {
    const rows = await db.select().from(shipments);
    const out = [];
    for (const s of rows) {
      const [steps, docs] = await Promise.all([
        db.select().from(shipmentSteps).where(eq(shipmentSteps.shipmentId, s.id)),
        db.select().from(documents).where(eq(documents.shipmentId, s.id)),
      ]);
      out.push({ ...s, steps, docs });
    }
    return NextResponse.json({ kind: "shipment", shipments: out });
  }

  const [sups, r, shs] = await Promise.all([
    db.select().from(suppliers),
    db.select().from(rfqs),
    db.select().from(shipments),
  ]);
  return NextResponse.json({
    kind: "overview",
    suppliers: sups.length,
    verified: sups.filter((s) => s.verified).length,
    rfqs: r.length,
    shipments: shs.length,
    value: shs.reduce((a, b) => a + b.valueUsd, 0),
  });
}
