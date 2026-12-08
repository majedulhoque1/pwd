import { Upload, FileDown, Sheet, Rows3, List } from "lucide-react";

export function Toolbar({ hasItems, grouped, onImport, onExportPdf, onExportExcel, onToggleGroup }: {
  hasItems: boolean; grouped: boolean;
  onImport: () => void; onExportPdf: () => void; onExportExcel: () => void; onToggleGroup: () => void;
}) {
  const btn = "press inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium disabled:opacity-40";
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2">
      <button onClick={onImport} className={`${btn} border-teal-600 bg-teal-600 text-white hover:bg-teal-700`}>
        <Upload size={14} /> Import BOQ
      </button>
      <button onClick={onExportPdf} disabled={!hasItems} className={`${btn} border-stone-200 bg-white text-stone-700 hover:border-stone-300`}>
        <FileDown size={14} /> PDF
      </button>
      <button onClick={onExportExcel} disabled={!hasItems} className={`${btn} border-stone-200 bg-white text-stone-700 hover:border-stone-300`}>
        <Sheet size={14} /> Excel
      </button>
      <span className="flex-1" />
      <button onClick={onToggleGroup} disabled={!hasItems}
        className={`${btn} border-stone-200 bg-white text-stone-600 hover:border-stone-300`}
        title={grouped ? "Showing chapter sections" : "Showing flat list"}>
        {grouped ? <Rows3 size={14} /> : <List size={14} />} {grouped ? "Sections" : "Flat"}
      </button>
    </div>
  );
}
