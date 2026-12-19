import { db } from "@/db";
import {
  suppliers,
  products,
  hsCodes,
  lanes,
  shipments,
  shipmentSteps,
  documents,
  phrases,
  rfqs,
  quotes,
  verifications,
} from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export const allSuppliers = async () => db.select().from(suppliers).orderBy(suppliers.id);
export const allProducts = async () => db.select().from(products).orderBy(products.id);
export const allHs = async () => db.select().from(hsCodes).orderBy(hsCodes.code);
export const allLanes = async () => db.select().from(lanes).orderBy(lanes.transitDays);
export const allPhrases = async () => db.select().from(phrases).orderBy(phrases.id);
export const allVerifications = async () => db.select().from(verifications);

export async function allShipments() {
  const [rows, sups, lns] = await Promise.all([
    db.select().from(shipments).orderBy(desc(shipments.id)),
    db.select().from(suppliers),
    db.select().from(lanes),
  ]);
  return rows.map((s) => ({
    ...s,
    supplier: sups.find((x) => x.id === s.supplierId) ?? null,
    lane: lns.find((x) => x.id === s.laneId) ?? null,
  }));
}

export async function getShipment(ref: string) {
  const rows = await db.select().from(shipments);
  const hit = rows.find((s) => s.ref === ref) ?? rows[0];
  if (!hit) return null;
  const [sups, lns, steps, docs] = await Promise.all([
    db.select().from(suppliers),
    db.select().from(lanes),
    db.select().from(shipmentSteps).where(eq(shipmentSteps.shipmentId, hit.id)),
    db.select().from(documents).where(eq(documents.shipmentId, hit.id)),
  ]);
  return {
    ...hit,
    supplier: sups.find((x) => x.id === hit.supplierId) ?? null,
    lane: lns.find((x) => x.id === hit.laneId) ?? null,
    steps: steps.sort((a, b) => a.idx - b.idx),
    docs,
  };
}

export async function getRfqWithQuotes(ref: string) {
  const all = await db.select().from(rfqs);
  const rfq = all.find((r) => r.ref === ref) ?? all[0];
  if (!rfq) return null;
  const [qs, sups] = await Promise.all([
    db.select().from(quotes).where(eq(quotes.rfqId, rfq.id)),
    db.select().from(suppliers),
  ]);
  return {
    rfq,
    quotes: qs.map((q) => ({ ...q, supplier: sups.find((s) => s.id === q.supplierId) ?? null })),
  };
}
