import { parseDimension } from "./dimension";
import { convert } from "./units";

export interface MeasureRow {
  label?: string;
  nos: number | string;
  mult: number | string;
  dims: (string | number)[];
  unit: string;
  deduct?: boolean;
}
const n = (v: number | string): number => {
  if (typeof v === "number") return v;
  const x = parseFloat(String(v).replace(/,/g, "").trim());
  return isNaN(x) ? 0 : x;
};

/** Quantity of one measurement row, in the row's own unit. */
export function rowQuantity(r: MeasureRow): number {
  let q = n(r.nos) * n(r.mult);
  for (const d of r.dims) {
    if (d == null || (typeof d === "string" && d.trim() === "")) continue; // blank dim = skip, not zero
    q *= parseDimension(d);
  }
  return q;
}

/** Total quantity for an item, summing rows (deductions subtract) and converting
 *  each row's unit into the item's unit. */
export function itemQuantity(rows: MeasureRow[], itemUnit: string): number {
  let total = 0;
  for (const r of rows) {
    const q = convert(rowQuantity(r), r.unit, itemUnit);
    total += (r.deduct ? -1 : 1) * q;
  }
  return total;
}

/** Parse one raw measurement row from the legacy/own format:
 *  [label, nos, mult, ...dims, unit, qty]  (unit = 2nd-last, qty = last). */
export function parseRawRow(raw: (string | number)[], deduct = false): MeasureRow {
  const a = raw.map((c) => (c == null ? "" : c));
  const unit = String(a.length >= 2 ? a[a.length - 2] : "");
  const dims = a.slice(3, Math.max(3, a.length - 2));
  return { label: String(a[0] ?? ""), nos: a[1] as string, mult: a[2] as string, dims, unit, deduct };
}
