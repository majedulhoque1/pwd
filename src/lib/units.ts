/** Unit families and conversion between the row's measured unit and the item's unit. */
type Factor = { family: string; toBase: number };
const U: Record<string, Factor> = {
  // length (base: metre)
  ft: { family: "length", toBase: 0.3048 }, rft: { family: "length", toBase: 0.3048 },
  feet: { family: "length", toBase: 0.3048 },
  m: { family: "length", toBase: 1 }, rm: { family: "length", toBase: 1 }, meter: { family: "length", toBase: 1 },
  // area (base: sqm)
  sft: { family: "area", toBase: 0.09290304 }, sqft: { family: "area", toBase: 0.09290304 },
  sqm: { family: "area", toBase: 1 }, m2: { family: "area", toBase: 1 },
  // volume (base: cum)
  cft: { family: "volume", toBase: 0.0283168 }, cuft: { family: "volume", toBase: 0.0283168 },
  cum: { family: "volume", toBase: 1 }, m3: { family: "volume", toBase: 1 },
};
const norm = (u: string) => (u || "").trim().toLowerCase().replace(/\.$/, "");

/** Convert a value from one unit to another. Unknown/non-dimensional units (job, each, nos,
 *  set, per tender, kg, ...) or same-family-missing -> returned unchanged. */
export function convert(value: number, from: string, to: string): number {
  const f = U[norm(from)], t = U[norm(to)];
  if (!f || !t || f.family !== t.family) return value;
  return (value * f.toBase) / t.toBase;
}
