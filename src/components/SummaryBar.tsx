import { useCountUp } from "../useCountUp";
import { CompositionBar } from "./CompositionBar";
import type { EstimateItem } from "../types";
import { money } from "../util";

export function SummaryBar({ items, compact }: { items: EstimateItem[]; compact?: boolean }) {
  const total = items.reduce((s, it) => s + it.qty * it.rate, 0);
  const shown = useCountUp(total);
  const costed = items.filter((it) => it.qty * it.rate > 0).length;
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-stone-400">Grand Total</p>
          <p className="mono tnum mt-0.5 text-3xl font-bold leading-none" style={{ color: "var(--money)" }}>
            ৳ {money(shown)}
          </p>
        </div>
        <p className="text-right text-xs text-stone-400">
          {items.length} item{items.length === 1 ? "" : "s"}<br />
          <span className="text-stone-400">{costed} priced</span>
        </p>
      </div>
      {!compact && <div className="mt-3"><CompositionBar items={items} /></div>}
    </div>
  );
}
