import { parentPort, workerData } from 'node:worker_threads';

/** Runs in a worker thread (node:worker_threads): builds a small, valid PDF invoice so the request thread stays free. */
const esc = (s: string) => s.replace(/[\\()]/g, '\\$&').replace(/[^\x20-\x7e]/g, '?');
function buildPdf(o: any): Buffer {
  const money = (n: number) => `INR ${Number(n).toFixed(2)}`;
  const lines: [number, number, string][] = [[20, 780, `INVOICE ${o.orderNumber}`]];
  let y = 750; const add = (t: string, size = 11) => { lines.push([size, y, t]); y -= size + 6; };
  add(`Placed: ${new Date(o.createdAt).toISOString().slice(0, 10)}    Status: ${o.status}    Payment: ${String(o.paymentMethod).toUpperCase()}`);
  add(`Ship to: ${o.shippingAddress.fullName}, ${o.shippingAddress.line1}, ${o.shippingAddress.city} ${o.shippingAddress.postalCode}`); y -= 8; add('Items', 13);
  for (const i of o.items) add(`${i.sku}  ${i.name.slice(0, 44)}  x${i.quantity}  @ ${money(i.unitPrice)}  = ${money(i.lineTotal)}`);
  y -= 8; add(`Subtotal ${money(o.subtotal)}`); if (o.discount > 0) add(`Discount -${money(o.discount)} (${o.couponCode ?? ''})`); add(`Shipping ${money(o.shippingCost)}`); add(`TOTAL ${money(o.total)}`, 14);
  const stream = lines.map(([size, yy, t]) => `BT /F1 ${size} Tf 40 ${yy} Td (${esc(t)}) Tj ET`).join('\n');
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}\nendstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  let out = '%PDF-1.4\n'; const offsets: number[] = [];
  objs.forEach((b, i) => { offsets.push(Buffer.byteLength(out)); out += `${i + 1} 0 obj\n${b}\nendobj\n`; });
  const xref = Buffer.byteLength(out);
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o2) => `${String(o2).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(out, 'latin1');
}
const pdf = buildPdf(workerData);
parentPort!.postMessage(pdf, [pdf.buffer as ArrayBuffer]);
