import { Trash2, Ruler, FileText } from "lucide-react";
import { chapterColor, chapterIcon, chapterLabel } from "../categories";
import type { EstimateItem } from "../types";
import { money } from "../util";
import { groupByChapter, amountOf } from "../lib/boq";

function ItemCard({ it, i, flashId, onUpdate, onRemove }: {
  it: EstimateItem; i: number; flashId?: string;
  onUpdate: (id: string, p: Partial<EstimateItem>) => void; onRemove: (id: string) => void;
}) {
  const Icon = chapterIcon(it.dsr_id);
  return (
    <li className={`overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm ${flashId === it.id ? "row-flash" : ""}`}>
      <div className="flex items-stretch">
        <span className="w-1.5 shrink-0" style={{ background: chapterColor(it.dsr_id) }} />
        <div className="flex-1 p-3">
          <div className="flex items-start gap-2">
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg"
              style={{ background: `${chapterColor(it.dsr_id)}14`, color: chapterColor(it.dsr_id) }}>
              <Icon size={16} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="mono text-xs text-stone-400">{it.dsr_id || "custom"}</span>
                <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-500">{chapterLabel(it.dsr_id)}</span>
                <span className="flex-1" />
                <span className="mono tnum text-[11px] text-stone-400">#{i}</span>
              </div>
              <p className="mt-1 line-clamp-2 text-[14px] leading-snug text-stone-700">{it.desc || "(no description)"}</p>
            </div>
            <button onClick={() => onRemove(it.id)} aria-label="Remove item"
              className="press -mr-1 -mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-stone-300 hover:bg-rose-50 hover:text-rose-600">
              <Trash2 size={16} />
            </button>
          </div>
          <div className="mt-3 flex items-end gap-2">
            <label className="flex-1">
              <span className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-stone-400">Quantity</span>
              <div className="flex items-center rounded-lg border border-stone-200 focus-within:border-teal-600">
                <input type="number" value={it.qty || ""} min={0} step="0.001" inputMode="decimal"
                  onChange={(e) => onUpdate(it.id, { qty: parseFloat(e.target.value) || 0 })}
                  className="mono tnum w-full rounded-l-lg bg-transparent px-2.5 py-2 text-right text-[15px]" placeholder="0.000" />
                <span className="px-2.5 text-xs text-stone-400">{it.unit}</span>
              </div>
            </label>
            <span className="pb-2 text-stone-300">×</span>
            <label className="w-28">
              <span className="mb-1 block text-[11px] font-medium uppercase tracking-wide text-stone-400">Rate</span>
              <input type="number" value={it.rate || ""} min={0} step="0.01" inputMode="decimal"
                onChange={(e) => onUpdate(it.id, { rate: parseFloat(e.target.value) || 0 })}
                className="mono tnum w-full rounded-lg border border-stone-200 bg-transparent px-2.5 py-2 text-right text-[15px] focus:border-teal-600" />
            </label>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-dashed border-stone-200 pt-2.5">
            <button className="press inline-flex items-center gap-1.5 rounded-lg bg-stone-100 px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-200"
              title="Measurement sheet (coming soon)">
              <Ruler size={14} /> Measure
            </button>
            <div className="text-right">
              <span className="mr-2 text-[11px] uppercase tracking-wide text-stone-400">Amount</span>
              <span className="mono tnum text-[15px] font-semibold" style={{ color: "var(--money)" }}>৳ {money(amountOf(it))}</span>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

export function EstimateView({ items, grouped, flashId, onUpdate, onRemove }: {
  items: EstimateItem[]; grouped: boolean; flashId?: string;
  onUpdate: (id: string, p: Partial<EstimateItem>) => void; onRemove: (id: string) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="grid flex-1 place-items-center p-8 text-center">
        <div>
          <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-teal-50 text-teal-600"><FileText size={28} /></div>
          <p className="text-[15px] font-medium text-stone-700">Your BOQ is empty</p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-stone-400">
            Search the rate library and tap items to add them, or import a tender BOQ to price it.
          </p>
        </div>
      </div>
    );
  }

  if (!grouped) {
    return (
      <ul className="space-y-2.5 pb-2">
        {items.map((it, i) => <ItemCard key={it.id} it={it} i={i + 1} flashId={flashId} onUpdate={onUpdate} onRemove={onRemove} />)}
      </ul>
    );
  }

  const { sections } = groupByChapter(items);
  let sl = 0;
  return (
    <div className="space-y-5 pb-2">
      {sections.map((sec) => (
        <div key={sec.chapter}>
          <div className="mb-2 flex items-center gap-2 rounded-lg px-1">
            <span className="h-3 w-3 rounded-sm" style={{ background: chapterColor(sec.items[0].dsr_id) }} />
            <span className="text-sm font-semibold text-stone-700">{sec.label}</span>
            <span className="text-xs text-stone-400">· {sec.items.length} item{sec.items.length === 1 ? "" : "s"}</span>
            <span className="flex-1" />
            <span className="mono tnum text-sm font-semibold" style={{ color: "var(--money)" }}>৳ {money(sec.subtotal)}</span>
          </div>
          <ul className="space-y-2.5">
            {sec.items.map((it) => { sl++; return <ItemCard key={it.id} it={it} i={sl} flashId={flashId} onUpdate={onUpdate} onRemove={onRemove} />; })}
          </ul>
        </div>
      ))}
    </div>
  );
}
