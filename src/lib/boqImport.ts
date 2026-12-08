import { matchRate, rateFor } from "../data/rates";
import type { EstimateItem, Region } from "../types";
import { uid } from "../util";

export interface ImportResult {
  items: (EstimateItem & { matched: boolean })[];
  matched: number;
  unmatched: number;
  headerRow: number;
  columns: Record<string, number>;
}

const num = (v: unknown): number => {
  if (typeof v === "number") return v;
  const x = parseFloat(String(v ?? "").replace(/,/g, "").replace(/tk\.?/i, "").trim());
  return isNaN(x) ? 0 : x;
};
const txt = (v: unknown) => String(v ?? "").trim();

const HEAD = {
  item: /\b(item\s*no|item|code|ref|dsr|sl\s*no)\b/i,
  desc: /\b(desc|description|particular|item of work|work)\b/i,
  unit: /\bunit\b/i,
  qty: /\b(qty|quantity|qnty|quantitiy)\b/i,
  rate: /\b(rate|unit rate|price)\b/i,
};

/** Detect the header row + column mapping within the first rows of a sheet. */
function detect(aoa: unknown[][]): { headerRow: number; cols: Record<string, number> } {
  for (let r = 0; r < Math.min(20, aoa.length); r++) {
    const row = aoa[r] || [];
    const cols: Record<string, number> = {};
    row.forEach((c, i) => {
      const s = txt(c);
      for (const [key, re] of Object.entries(HEAD)) {
        if (cols[key] === undefined && re.test(s)) cols[key] = i;
      }
    });
    if (cols.desc !== undefined && (cols.qty !== undefined || cols.rate !== undefined)) {
      return { headerRow: r, cols };
    }
  }
  // positional fallback: [sl, item, desc, unit, qty, rate]
  return { headerRow: -1, cols: { item: 1, desc: 2, unit: 3, qty: 4, rate: 5 } };
}

/** Parse a tender BOQ (array-of-arrays) into estimate items, matching each to the rate schedule. */
export function parseBoq(aoa: unknown[][], region: Region): ImportResult {
  const { headerRow, cols } = detect(aoa);
  const out: (EstimateItem & { matched: boolean })[] = [];
  let matched = 0;
  for (let r = headerRow + 1; r < aoa.length; r++) {
    const row = aoa[r] || [];
    const itemNo = txt(row[cols.item]);
    const desc = cols.desc !== undefined ? txt(row[cols.desc]) : "";
    const unit = cols.unit !== undefined ? txt(row[cols.unit]) : "";
    const qty = cols.qty !== undefined ? num(row[cols.qty]) : 0;
    const boqRate = cols.rate !== undefined ? num(row[cols.rate]) : 0;
    // keep a row only if it has a qty, a rate, or an item number starting with a digit;
    // this skips blank rows AND section-heading rows (e.g. "CHAPTER 8 - STEEL")
    const looksNumeric = /^\d/.test(itemNo);
    if (!qty && !boqRate && !looksNumeric) continue;

    const hit = matchRate(itemNo);
    if (hit) matched++;
    out.push({
      id: uid(),
      dsr_id: hit?.item_no ?? itemNo,
      desc: desc || hit?.desc || "",
      unit: unit || hit?.unit || "",
      rate: boqRate > 0 ? boqRate : hit ? rateFor(hit, region) : 0,
      qty,
      matched: !!hit,
    });
  }
  return { items: out, matched, unmatched: out.length - matched, headerRow, columns: cols };
}
