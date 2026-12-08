import { useMemo, useState } from "react";
import { Search, Plus } from "lucide-react";
import { searchRates, rateFor } from "../data/rates";
import { chapterColor, chapterIcon, chapterLabel } from "../categories";
import type { Region, RateItem } from "../types";
import { money } from "../util";

export function RateLibrary({ region, onAdd, addedIds }: {
  region: Region; onAdd: (r: RateItem) => void; addedIds: Set<string>;
}) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => searchRates(query), [query]);
  return (
    <div className="flex h-full flex-col">
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" size={18} />
        <input
          value={query} onChange={(e) => setQuery(e.target.value)} inputMode="search"
          placeholder="Search 1,990 rate items…"
          className="w-full rounded-xl border border-stone-200 bg-white py-3 pl-10 pr-3 text-[15px] shadow-sm focus:border-teal-600"
          aria-label="Search rate library"
        />
      </div>
      <p className="mb-2 px-1 text-xs text-stone-400">{results.length} items · tap to add</p>
      <ul className="-mx-1 flex-1 space-y-1.5 overflow-auto px-1 pb-2">
        {results.map((r) => {
          const Icon = chapterIcon(r.item_no);
          const added = addedIds.has(r.item_no);
          return (
            <li key={r._id}>
              <button onClick={() => onAdd(r)}
                className="press group flex w-full items-stretch gap-0 overflow-hidden rounded-xl border border-stone-200 bg-white text-left shadow-sm hover:border-teal-300 hover:shadow">
                <span className="w-1.5 shrink-0" style={{ background: chapterColor(r.item_no) }} />
                <span className="flex flex-1 items-center gap-3 p-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg"
                    style={{ background: `${chapterColor(r.item_no)}14`, color: chapterColor(r.item_no) }}>
                    <Icon size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="mono text-xs text-stone-400">{r.item_no}</span>
                      <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-500">{chapterLabel(r.item_no)}</span>
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-[14px] leading-snug text-stone-700">{r.desc}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="mono tnum block text-sm font-semibold text-stone-800">{money(rateFor(r, region))}</span>
                    <span className="block text-[11px] text-stone-400">per {r.unit}</span>
                  </span>
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg transition ${added ? "bg-teal-600 text-white" : "bg-stone-100 text-stone-500 group-hover:bg-teal-600 group-hover:text-white"}`}>
                    <Plus size={16} />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
