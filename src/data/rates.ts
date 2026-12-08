import raw from "./rates.json";
import type { RateItem, Region } from "../types";
const all = (raw as { items: RateItem[] }).items;
export const costableItems: RateItem[] = all.filter((i) => i.costable).map((i, idx) => ({ ...i, _id: idx }));

/** Case-insensitive search over item number + description. Returns up to `limit`. */
export function searchRates(q: string, limit = 60): RateItem[] {
  const s = q.trim().toLowerCase();
  if (!s) return costableItems.slice(0, limit);
  const terms = s.split(/\s+/);
  const out: RateItem[] = [];
  for (const it of costableItems) {
    const hay = (it.item_no + " " + it.desc).toLowerCase();
    if (terms.every((t) => hay.includes(t))) {
      out.push(it);
      if (out.length >= limit) break;
    }
  }
  return out;
}
export const rateFor = (it: RateItem, r: Region): number => it.rates[r] ?? 0;

const byNo = new Map(costableItems.map((i) => [i.item_no, i]));
export function rateByNo(itemNo: string, r: Region): number | null {
  const it = byNo.get(itemNo);
  return it ? (it.rates[r] ?? 0) : null;
}

/** Normalize an item number for fuzzy matching: trim, drop leading zeros per dotted segment. */
export function normNo(s: string): string {
  return String(s || "").trim().replace(/\s+/g, "")
    .split(".").map((seg) => seg.replace(/^0+(?=\d)/, "")).join(".");
}
const byNorm = new Map<string, RateItem>();
for (const it of costableItems) {
  const k = normNo(it.item_no);
  if (!byNorm.has(k)) byNorm.set(k, it);
}
/** Find a schedule item by (normalized) item number. */
export function matchRate(itemNo: string): RateItem | null {
  return byNo.get(itemNo) ?? byNorm.get(normNo(itemNo)) ?? null;
}
