import { X, CheckCircle2, AlertTriangle } from "lucide-react";
import type { ImportResult } from "../lib/boqImport";

export function ImportReview({ result, onConfirm, onCancel }: {
  result: ImportResult; onConfirm: (mode: "replace" | "append") => void; onCancel: () => void;
}) {
  const unmatched = result.items.filter((i) => !i.matched);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={onCancel}>
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-stone-800">Import BOQ</h2>
          <button onClick={onCancel} className="press grid h-8 w-8 place-items-center rounded-lg text-stone-400 hover:bg-stone-100"><X size={16} /></button>
        </div>
        <p className="mt-1 text-sm text-stone-500">{result.items.length} line item{result.items.length === 1 ? "" : "s"} found.</p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-teal-200 bg-teal-50 p-3">
            <CheckCircle2 className="text-teal-600" size={18} />
            <p className="mono tnum mt-1 text-2xl font-bold text-teal-700">{result.matched}</p>
            <p className="text-xs text-teal-700/80">matched to rate schedule</p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
            <AlertTriangle className="text-amber-600" size={18} />
            <p className="mono tnum mt-1 text-2xl font-bold text-amber-700">{result.unmatched}</p>
            <p className="text-xs text-amber-700/80">need manual review</p>
          </div>
        </div>

        {unmatched.length > 0 && (
          <div className="mt-3 max-h-28 overflow-auto rounded-lg border border-stone-200 p-2 text-xs text-stone-500">
            <p className="mb-1 font-medium text-stone-600">Unmatched item numbers:</p>
            {unmatched.slice(0, 20).map((i) => (
              <span key={i.id} className="mono mr-1 inline-block rounded bg-stone-100 px-1.5 py-0.5">{i.dsr_id || "—"}</span>
            ))}
          </div>
        )}

        <div className="mt-5 flex gap-2">
          <button onClick={() => onConfirm("append")} className="press flex-1 rounded-xl border border-stone-200 bg-white py-2.5 text-sm font-medium text-stone-700 hover:border-stone-300">
            Add to current
          </button>
          <button onClick={() => onConfirm("replace")} className="press flex-1 rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
            Replace &amp; import
          </button>
        </div>
      </div>
    </div>
  );
}
