import { useRef, useState } from "react";
import { Ruler } from "lucide-react";
import * as XLSX from "xlsx";
import { REGIONS, type Project, type Region, type RateItem, type EstimateItem } from "./types";
import { rateFor, rateByNo } from "./data/rates";
import { parseBoq, type ImportResult } from "./lib/boqImport";
import { exportPdf, exportExcel } from "./lib/boqExport";
import { uid } from "./util";
import { RateLibrary } from "./components/RateLibrary";
import { EstimateView } from "./components/EstimateView";
import { SummaryBar } from "./components/SummaryBar";
import { Segmented } from "./components/Segmented";
import { Toolbar } from "./components/Toolbar";
import { ImportReview } from "./components/ImportReview";
import { InstallPrompt } from "./components/InstallPrompt";
import { Splash } from "./components/Splash";

export default function App() {
  const [project, setProject] = useState<Project>({ name_of_work: "", estimate_id: "", region: "dhaka", items: [] });
  const [tab, setTab] = useState<"library" | "estimate">("library");
  const [grouped, setGrouped] = useState(true);
  const [flashId, setFlashId] = useState<string | undefined>();
  const [pending, setPending] = useState<ImportResult | null>(null);
  const flashTimer = useRef<number>(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const patch = (p: Partial<Project>) => setProject((s) => ({ ...s, ...p }));

  const setRegion = (region: Region) =>
    patch({ region, items: project.items.map((it) => { const r = rateByNo(it.dsr_id, region); return r == null ? it : { ...it, rate: r }; }) });

  const addItem = (r: RateItem) => {
    const item: EstimateItem = { id: uid(), dsr_id: r.item_no, desc: r.desc, unit: r.unit, rate: rateFor(r, project.region), qty: 0 };
    patch({ items: [...project.items, item] });
    setFlashId(item.id);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlashId(undefined), 1200);
  };
  const updateItem = (id: string, p: Partial<EstimateItem>) =>
    patch({ items: project.items.map((it) => (it.id === id ? { ...it, ...p } : it)) });
  const removeItem = (id: string) => patch({ items: project.items.filter((it) => it.id !== id) });
  const addedIds = new Set(project.items.map((it) => it.dsr_id));

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      const wb = XLSX.read(await f.arrayBuffer());
      const ws = wb.Sheets[wb.SheetNames[0]];
      const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: false, raw: true }) as unknown[][];
      setPending(parseBoq(aoa, project.region));
      setTab("estimate");
    } catch {
      alert("Could not read that file. Please provide a .xlsx, .xls or .csv BOQ.");
    }
  }
  function confirmImport(mode: "replace" | "append") {
    if (!pending) return;
    const items: EstimateItem[] = pending.items.map(({ matched, ...it }) => { void matched; return it; });
    patch({ items: mode === "replace" ? items : [...project.items, ...items] });
    setPending(null);
  }

  const toolbar = (
    <Toolbar hasItems={project.items.length > 0} grouped={grouped}
      onImport={() => fileRef.current?.click()} onExportPdf={() => exportPdf(project)}
      onExportExcel={() => exportExcel(project)} onToggleGroup={() => setGrouped((g) => !g)} />
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <Splash />
      <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={onFile} />
      {pending && <ImportReview result={pending} onConfirm={confirmImport} onCancel={() => setPending(null)} />}
      <InstallPrompt />

      <header className="sticky top-0 z-20 border-b border-stone-200 bg-gradient-to-r from-teal-800 to-teal-700 text-white">
        <div className="mx-auto w-full max-w-6xl px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 ring-1 ring-white/20"><Ruler size={18} /></span>
            <div className="leading-tight">
              <h1 className="text-base font-semibold tracking-tight">PWD Estimator</h1>
              <p className="text-[11px] text-teal-100/80">Schedule of Rates 2026 · offline</p>
            </div>
            <div className="flex-1" />
            <select value={project.region} onChange={(e) => setRegion(e.target.value as Region)}
              className="max-w-[46vw] truncate rounded-lg border border-white/20 bg-teal-900/40 px-2.5 py-1.5 text-sm text-white" aria-label="Rate region">
              {REGIONS.map((r) => <option key={r.id} value={r.id} className="text-stone-900">{r.label}</option>)}
            </select>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <input value={project.name_of_work} onChange={(e) => patch({ name_of_work: e.target.value })} placeholder="Name of Work"
              className="min-w-[200px] flex-1 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-sm text-white placeholder:text-teal-100/60" />
            <input value={project.estimate_id} onChange={(e) => patch({ estimate_id: e.target.value })} placeholder="Estimate ID"
              className="w-36 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-sm text-white placeholder:text-teal-100/60" />
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-6xl px-4 pt-3 lg:hidden">
        <Segmented value={tab} onChange={setTab}
          options={[{ id: "library", label: "Rate Library" }, { id: "estimate", label: `BOQ (${project.items.length})` }]} />
      </div>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-36 pt-3 lg:grid lg:grid-cols-[1.1fr_1fr] lg:gap-5 lg:pb-6">
        <section className={`${tab === "library" ? "flex" : "hidden"} min-h-0 flex-col lg:flex lg:max-h-[calc(100dvh-180px)] lg:sticky lg:top-[132px]`}>
          <RateLibrary region={project.region} onAdd={addItem} addedIds={addedIds} />
        </section>

        <section className={`${tab === "estimate" ? "block" : "hidden"} lg:block`}>
          <div className="hidden lg:block lg:sticky lg:top-[132px] lg:z-10 lg:bg-[var(--paper)] lg:pb-3">
            <SummaryBar items={project.items} />
            <div className="pt-3">{toolbar}</div>
          </div>
          <div className="lg:hidden">{toolbar}</div>
          <EstimateView items={project.items} grouped={grouped} flashId={flashId} onUpdate={updateItem} onRemove={removeItem} />
        </section>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-stone-200 bg-[var(--paper)]/95 p-3 backdrop-blur lg:hidden"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <button className="w-full text-left" onClick={() => setTab("estimate")} aria-label="View BOQ">
          <SummaryBar items={project.items} compact />
        </button>
      </div>
    </div>
  );
}
