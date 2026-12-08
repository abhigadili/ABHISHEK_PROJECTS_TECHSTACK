import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { download } from '@hrp/utils';

export type Table = { name: string; columns: string[]; rows: (string | number | null | undefined)[][] };

export function toXlsx(tables: Table[], file: string) {
  const wb = XLSX.utils.book_new();
  tables.forEach((t) =>
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([t.columns, ...t.rows]), t.name.slice(0, 28) || 'Sheet')
  );
  XLSX.writeFile(wb, file);
}
export function toCsv(t: Table, file: string) {
  download(
    new Blob([XLSX.utils.sheet_to_csv(XLSX.utils.aoa_to_sheet([t.columns, ...t.rows]))], { type: 'text/csv' }),
    file
  );
}
export function toPdf(title: string, tables: Table[], file: string) {
  const doc = new jsPDF({ orientation: 'landscape' });
  doc.setFontSize(16);
  doc.text(title, 14, 16);
  doc.setFontSize(9);
  doc.text(`Generated ${new Date().toLocaleString()} — demo data`, 14, 22);
  let y = 28;
  tables.forEach((t) => {
    doc.setFontSize(11);
    doc.text(t.name, 14, y);
    autoTable(doc, {
      head: [t.columns],
      body: t.rows.map((r) => r.map((c) => String(c ?? ''))),
      startY: y + 3,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [79, 70, 229] },
      margin: { left: 14, right: 14 },
    });
    y = ((doc as any).lastAutoTable?.finalY ?? y) + 12;
    if (y > 180) {
      doc.addPage();
      y = 16;
    }
  });
  doc.save(file);
}
