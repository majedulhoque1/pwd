import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { groupByChapter, amountOf } from "./boq";
import { REGIONS, type Project } from "../types";
import { money } from "../util";

const regionLabel = (id: string) => REGIONS.find((r) => r.id === id)?.label ?? id;
const safeName = (p: Project) =>
  (p.name_of_work || "BOQ").replace(/[^\wঀ-৿ -]/g, "").trim().slice(0, 60) || "BOQ";

/** Priced Bill of Quantities -> .xlsx (numbers kept numeric for re-use). */
export function exportExcel(project: Project) {
  const { sections, grandTotal } = groupByChapter(project.items);
  const aoa: (string | number)[][] = [];
  aoa.push(["Name of Work:", project.name_of_work || ""]);
  aoa.push(["Estimate ID:", project.estimate_id || "", "", "Region:", regionLabel(project.region)]);
  aoa.push([]);
  aoa.push(["SL", "Item No", "Description", "Unit", "Qty", "Rate (Tk.)", "Amount (Tk.)"]);
  let sl = 0;
  for (const sec of sections) {
    aoa.push([sec.label, "", "", "", "", "", ""]);
    for (const it of sec.items) {
      sl++;
      aoa.push([sl, it.dsr_id, it.desc, it.unit, Number(it.qty) || 0, Number(it.rate) || 0, +amountOf(it).toFixed(2)]);
    }
    aoa.push(["", "", `Sub-total ${sec.label}`, "", "", "", +sec.subtotal.toFixed(2)]);
  }
  aoa.push(["", "", "GRAND TOTAL", "", "", "", +grandTotal.toFixed(2)]);

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws["!cols"] = [{ wch: 5 }, { wch: 10 }, { wch: 60 }, { wch: 8 }, { wch: 12 }, { wch: 12 }, { wch: 14 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "BOQ");
  XLSX.writeFile(wb, `${safeName(project)}-BOQ.xlsx`, { compression: true });
}

/** Priced Bill of Quantities -> printable PDF. */
export function exportPdf(project: Project) {
  const { sections, grandTotal } = groupByChapter(project.items);
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();

  doc.setFont("helvetica", "bold").setFontSize(13);
  doc.text(`Name of Work: ${project.name_of_work || "—"}`, W / 2, 40, { align: "center" });
  doc.setFont("helvetica", "normal").setFontSize(9);
  doc.text(`Estimate ID: ${project.estimate_id || "—"}   |   Region: ${regionLabel(project.region)}`, W / 2, 56, { align: "center" });

  type Row = { c: string[]; kind: "section" | "item" | "subtotal" | "grand" };
  const rows: Row[] = [];
  let sl = 0;
  for (const sec of sections) {
    rows.push({ c: [sec.label, "", "", "", "", ""], kind: "section" });
    for (const it of sec.items) {
      sl++;
      rows.push({ c: [String(sl), it.dsr_id, it.desc, it.unit, money(Number(it.qty) || 0), money(amountOf(it))], kind: "item" });
    }
    rows.push({ c: ["", "", `Sub-total ${sec.label}`, "", "", money(sec.subtotal)], kind: "subtotal" });
  }
  rows.push({ c: ["", "", "GRAND TOTAL (Tk.)", "", "", money(grandTotal)], kind: "grand" });

  autoTable(doc, {
    startY: 72,
    head: [["SL", "Item No", "Description", "Unit", "Qty", "Amount (Tk.)"]],
    body: rows.map((r) => r.c),
    styles: { fontSize: 8, cellPadding: 3, valign: "top", overflow: "linebreak" },
    headStyles: { fillColor: [15, 118, 110], halign: "left" },
    columnStyles: {
      0: { cellWidth: 26, halign: "right" }, 1: { cellWidth: 48 },
      3: { cellWidth: 36 }, 4: { cellWidth: 56, halign: "right" }, 5: { cellWidth: 70, halign: "right" },
    },
    didParseCell: (d) => {
      const kind = rows[d.row.index]?.kind;
      if (kind === "section") { d.cell.styles.fillColor = [241, 245, 244]; d.cell.styles.fontStyle = "bold"; }
      if (kind === "subtotal") { d.cell.styles.fontStyle = "bold"; d.cell.styles.textColor = [60, 60, 60]; }
      if (kind === "grand") { d.cell.styles.fillColor = [6, 95, 70]; d.cell.styles.textColor = [255, 255, 255]; d.cell.styles.fontStyle = "bold"; }
    },
  });
  doc.save(`${safeName(project)}-BOQ.pdf`);
}
