import { chapterOf } from "../categories";
import type { EstimateItem } from "../types";

export const amountOf = (it: EstimateItem) => (Number(it.qty) || 0) * (Number(it.rate) || 0);

export interface BoqSection {
  chapter: number;
  label: string;         // "Ch 04"
  items: EstimateItem[];
  subtotal: number;
}
/** Group items by PWD chapter (preserving first-seen order), with section subtotals + grand total. */
export function groupByChapter(items: EstimateItem[]): { sections: BoqSection[]; grandTotal: number } {
  const map = new Map<number, BoqSection>();
  const order: number[] = [];
  for (const it of items) {
    const ch = chapterOf(it.dsr_id);
    if (!map.has(ch)) {
      map.set(ch, { chapter: ch, label: ch ? `Ch ${String(ch).padStart(2, "0")}` : "Other", items: [], subtotal: 0 });
      order.push(ch);
    }
    const sec = map.get(ch)!;
    sec.items.push(it);
    sec.subtotal += amountOf(it);
  }
  const sections = order.map((ch) => map.get(ch)!);
  const grandTotal = sections.reduce((s, sec) => s + sec.subtotal, 0);
  return { sections, grandTotal };
}
