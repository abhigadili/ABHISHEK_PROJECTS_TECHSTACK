import { jsPDF } from 'jspdf';

/** Plain business-letter PDF (offer / relieving / experience letters). */
export function letterPdf(title: string, paragraphs: string[], file: string) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  let y = 64;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(title, 56, y);
  y += 12;
  doc.setDrawColor(79, 70, 229);
  doc.setLineWidth(1.5);
  doc.line(56, y, 539, y);
  y += 28;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  for (const p of paragraphs) {
    const lines = doc.splitTextToSize(p, 483) as string[];
    if (y + lines.length * 15 > 780) {
      doc.addPage();
      y = 64;
    }
    doc.text(lines, 56, y);
    y += lines.length * 15 + 10;
  }
  doc.save(file);
}

export const fill = (tpl: string, vars: Record<string, string>) =>
  tpl.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => vars[k] ?? '');
export const htmlToText = (html: string) =>
  html
    .replace(/<\/p>|<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();
