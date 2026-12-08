import { describe, it, expect } from "vitest";
import { parseDimension } from "./dimension";
import { convert } from "./units";
import { rowQuantity, itemQuantity, parseRawRow, type MeasureRow } from "./measure";
import bdProject from "./__fixtures__/bd-project.json";
import bdWork from "./__fixtures__/bd-work.json";

describe("parseDimension (feet-inch -> decimal feet)", () => {
  const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(1e-4);
  it("feet-inch (hyphen is a separator)", () => near(parseDimension("15'-5\""), 15 + 5 / 12));
  it("feet only", () => near(parseDimension("10'"), 10));
  it("inch only", () => near(parseDimension("10\""), 10 / 12));
  it("zero inch", () => near(parseDimension("7'-0\""), 7));
  it("other feet-inch", () => near(parseDimension("11'-4\""), 11 + 4 / 12));
  it("plain decimal (metric)", () => near(parseDimension("10.008"), 10.008));
  it("empty", () => expect(parseDimension("")).toBe(0));
});

describe("convert", () => {
  it("cft -> cum", () => expect(convert(35.3147, "cft", "cum")).toBeCloseTo(1, 3));
  it("sqft -> sqm", () => expect(convert(10.7639, "sqft", "sqm")).toBeCloseTo(1, 3));
  it("same unit", () => expect(convert(5, "sqm", "sqm")).toBe(5));
  it("non-dimensional passthrough", () => expect(convert(2, "job", "job")).toBe(2));
});

describe("rowQuantity", () => {
  it("area row 10.008 x 10.008 sqm", () =>
    expect(rowQuantity({ nos: "1", mult: "1", dims: ["10.008", "10.008"], unit: "sqm" })).toBeCloseTo(100.16, 2));
  it("volume row feet-inch -> cft", () =>
    expect(rowQuantity({ nos: "1", mult: "1", dims: ["15'-5\"", "10'", "11'-4\""], unit: "cft" })).toBeCloseTo(1747.22, 1));
  it("blank dims = direct quantity (nos x mult)", () =>
    expect(rowQuantity({ nos: "1", mult: "1", dims: ["", "", ""], unit: "cum" })).toBe(1));
  it("explicit zero dim still zeroes", () =>
    expect(rowQuantity({ nos: "1", mult: "1", dims: ["0", "5"], unit: "sqm" })).toBe(0));
});

// ---- parity: recompute each item's qty from real estimates (geometric items) ----
const isRebar = (rows: any[]) => rows.some((r) => r.some((c: any) => String(c).includes("rft/kg")));
function rowsOf(item: any): { rows: (string | number)[][]; flags: boolean[] } {
  const m = item.measurements;
  if (Array.isArray(m)) return { rows: m, flags: [] };
  if (m && Array.isArray(m.rows)) return { rows: m.rows, flags: m.deduction_flags || [] };
  return { rows: [], flags: [] };
}
for (const proj of [bdProject, bdWork] as any[]) {
  describe(`parity: ${proj.name_of_work?.trim()}`, () => {
    for (const item of proj.items) {
      const { rows, flags } = rowsOf(item);
      if (!rows.length) continue;
      if (isRebar(rows)) continue; // bar-bending schedule = v2
      const stored = parseFloat(String(item.qty).replace(/,/g, ""));
      const mrows: MeasureRow[] = rows.map((r, i) => parseRawRow(r, !!flags[i]));
      it(`${item.dsr_id || "(custom)"} qty ~= ${stored}`, () => {
        const got = itemQuantity(mrows, item.unit);
        const tol = Math.max(0.05, Math.abs(stored) * 0.005);
        expect(Math.abs(got - stored)).toBeLessThanOrEqual(tol);
      });
    }
  });
}
