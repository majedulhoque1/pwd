import { describe, it, expect } from "vitest";
import { parseBoq } from "./boqImport";
import { groupByChapter, amountOf } from "./boq";
import { matchRate, normNo } from "../data/rates";

describe("normNo + matchRate", () => {
  it("normalizes leading zeros per segment", () => {
    expect(normNo("04.01")).toBe("4.1");
    expect(normNo(" 02.1.2 ")).toBe("2.1.2");
  });
  it("matches a real schedule item by loose number", () => {
    const hit = matchRate("02.1.2");
    expect(hit).toBeTruthy();
    expect(hit!.unit).toBe("cum");
  });
});

describe("parseBoq (tender BOQ import)", () => {
  const aoa: unknown[][] = [
    ["Tender BOQ — Some Project"],
    ["SL", "Item No", "Description of Items", "Unit", "Quantity", "Rate"],
    [1, "02.1.2", "", "cum", "66.735", ""],       // rate blank -> fill from schedule
    [2, "4.1", "", "cum", "197.33", "9,400.00"],  // loose number + own rate
    ["", "CHAPTER 8 - STEEL", "", "", "", ""],      // heading -> skipped
    [3, "99.99.99", "Non-schedule custom item", "nos", "5", "1200"], // unmatched
  ];
  const res = parseBoq(aoa, "dhaka");
  it("detects header row 1", () => expect(res.headerRow).toBe(1));
  it("imports 3 costable rows, skips heading", () => expect(res.items.length).toBe(3));
  it("matches 2 to schedule, 1 unmatched", () => {
    expect(res.matched).toBe(2);
    expect(res.unmatched).toBe(1);
  });
  it("fills blank rate from schedule (02.1.2 = 173)", () => {
    const row = res.items.find((i) => i.dsr_id === "02.1.2")!;
    expect(row.rate).toBe(173);
    expect(row.unit).toBe("cum");
    expect(row.desc.length).toBeGreaterThan(10); // description filled from schedule
  });
  it("keeps BOQ-provided rate when present", () => {
    const row = res.items.find((i) => i.dsr_id === "4.1")!;
    expect(row.rate).toBe(9400);
  });
});

describe("groupByChapter", () => {
  const items = [
    { id: "a", dsr_id: "02.1.2", desc: "", unit: "cum", qty: 10, rate: 100 },  // ch2 = 1000
    { id: "b", dsr_id: "4.1", desc: "", unit: "cum", qty: 2, rate: 500 },       // ch4 = 1000
    { id: "c", dsr_id: "02.3.1", desc: "", unit: "cum", qty: 1, rate: 250 },    // ch2 += 250
  ];
  const { sections, grandTotal } = groupByChapter(items);
  it("groups into 2 chapters in first-seen order", () => {
    expect(sections.map((s) => s.chapter)).toEqual([2, 4]);
  });
  it("computes section subtotals and grand total", () => {
    expect(sections[0].subtotal).toBe(1250);
    expect(sections[1].subtotal).toBe(1000);
    expect(grandTotal).toBe(2250);
  });
  it("amountOf", () => expect(amountOf(items[0])).toBe(1000));
});
