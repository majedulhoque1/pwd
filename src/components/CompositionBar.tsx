import { chapterColor, chapterLabel } from "../categories";
import type { EstimateItem } from "../types";
import { money0 } from "../util";

/** A slim stacked bar + legend showing how the estimate total breaks down by work chapter. */
export function CompositionBar({ items }: { items: EstimateItem[] }) {
  const byCh = new Map<number, { amount: number; color: string; label: string }>();
  let total = 0;
  for (const it of items) {
    const amt = it.qty * it.rate;
    if (amt <= 0) continue;
    total += amt;
    const key = parseInt(chapterLabel(it.dsr_id).replace(/\D/g, "") || "0", 10);
    const cur = byCh.get(key) ?? { amount: 0, color: chapterColor(it.dsr_id), label: chapterLabel(it.dsr_id) };
    cur.amount += amt;
    byCh.set(key, cur);
  }
  const segs = [...byCh.values()].sort((a, b) => b.amount - a.amount);
  if (total <= 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
        {segs.map((s, i) => (
          <div key={i} className="h-full press" style={{ width: `${(s.amount / total) * 100}%`, background: s.color }}
            title={`${s.label} · ${money0(s.amount)}`} />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {segs.slice(0, 6).map((s, i) => (
          <span key={i} className="inline-flex items-center gap-1.5 text-xs text-stone-500">
            <span className="h-2 w-2 rounded-sm" style={{ background: s.color }} />
            {s.label}
            <span className="tnum text-stone-400">{Math.round((s.amount / total) * 100)}%</span>
          </span>
        ))}
      </div>
    </div>
  );
}
