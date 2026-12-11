import { esc } from './util';
/** Token-driven SVG charts (strings). The CSS classes live in ui.css so every theme/colour preset recolours them automatically. */
export interface Series { label: string; values: number[]; color?: string }
const COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)', 'var(--chart-6)'];
const nice = (max: number) => { if (max <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(max))); const n = max / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; };
const short = (n: number) => (n >= 1e7 ? (n / 1e7).toFixed(1) + 'Cr' : n >= 1e5 ? (n / 1e5).toFixed(1) + 'L' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + 'k' : String(Math.round(n * 10) / 10));

export function barChart(labels: string[], series: Series[], o: { w?: number; h?: number; ariaLabel?: string; horizontal?: boolean } = {}): string {
  const w = o.w ?? 640, h = o.h ?? 260, m = { t: 14, r: 12, b: 34, l: 46 }; const iw = w - m.l - m.r, ih = h - m.t - m.b;
  const max = nice(Math.max(1, ...series.flatMap((s) => s.values))); const gw = iw / Math.max(1, labels.length); const bw = Math.min(46, (gw * 0.7) / series.length);
  let g = ''; for (let i = 0; i <= 4; i++) { const y = m.t + ih - (ih * i) / 4; g += `<line class="grid-line" x1="${m.l}" x2="${w - m.r}" y1="${y}" y2="${y}"/><text x="${m.l - 8}" y="${y + 4}" text-anchor="end">${short((max * i) / 4)}</text>`; }
  let bars = ''; labels.forEach((lb, i) => { const x0 = m.l + gw * i + (gw - bw * series.length) / 2; series.forEach((s, k) => { const v = s.values[i] ?? 0; const bh = (v / max) * ih; bars += `<rect x="${x0 + bw * k}" y="${m.t + ih - bh}" width="${bw - 2}" height="${Math.max(0, bh)}" rx="4" fill="${s.color || COLORS[k % 6]}"><title>${esc(s.label)} · ${esc(lb)}: ${v}</title></rect>`; }); bars += `<text x="${m.l + gw * i + gw / 2}" y="${h - 12}" text-anchor="middle">${esc(lb.length > 10 ? lb.slice(0, 9) + '…' : lb)}</text>`; });
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.ariaLabel || 'Bar chart')}" preserveAspectRatio="xMidYMid meet" style="width:100%;height:auto">${g}<line class="axis" x1="${m.l}" x2="${w - m.r}" y1="${m.t + ih}" y2="${m.t + ih}"/>${bars}</svg>`;
}
export function lineChart(labels: string[], series: Series[], o: { w?: number; h?: number; ariaLabel?: string } = {}): string {
  const w = o.w ?? 640, h = o.h ?? 260, m = { t: 14, r: 14, b: 34, l: 46 }; const iw = w - m.l - m.r, ih = h - m.t - m.b; const max = nice(Math.max(1, ...series.flatMap((s) => s.values)));
  const X = (i: number) => m.l + (labels.length <= 1 ? iw / 2 : (iw * i) / (labels.length - 1)); const Y = (v: number) => m.t + ih - (v / max) * ih;
  let g = ''; for (let i = 0; i <= 4; i++) { const y = m.t + ih - (ih * i) / 4; g += `<line class="grid-line" x1="${m.l}" x2="${w - m.r}" y1="${y}" y2="${y}"/><text x="${m.l - 8}" y="${y + 4}" text-anchor="end">${short((max * i) / 4)}</text>`; }
  let lines = ''; series.forEach((s, k) => { const c = s.color || COLORS[k % 6]; const pts = s.values.map((v, i) => `${X(i)},${Y(v)}`).join(' '); lines += `<polygon points="${X(0)},${m.t + ih} ${pts} ${X(s.values.length - 1)},${m.t + ih}" fill="${c}" opacity=".12"/><polyline points="${pts}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>` + s.values.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="3.5" fill="var(--surface)" stroke="${c}" stroke-width="2"><title>${esc(s.label)} · ${esc(labels[i])}: ${v}</title></circle>`).join(''); });
  const lab = labels.map((lb, i) => `<text x="${X(i)}" y="${h - 12}" text-anchor="middle">${esc(lb)}</text>`).join('');
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(o.ariaLabel || 'Line chart')}" style="width:100%;height:auto">${g}${lines}${lab}</svg>`;
}
export function donutChart(items: { label: string; value: number; color?: string }[], o: { size?: number; ariaLabel?: string; center?: string } = {}): string {
  const s = o.size ?? 200, r = s / 2 - 14, c = s / 2, total = items.reduce((a, b) => a + b.value, 0) || 1; let a0 = -Math.PI / 2; let arcs = '';
  items.forEach((it, i) => { const a1 = a0 + (it.value / total) * Math.PI * 2; const large = a1 - a0 > Math.PI ? 1 : 0; const col = it.color || COLORS[i % 6];
    if (items.length === 1 || it.value === total) arcs += `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${col}" stroke-width="24"><title>${esc(it.label)}: ${it.value}</title></circle>`;
    else if (it.value > 0) arcs += `<path d="M${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A${r} ${r} 0 ${large} 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)}" fill="none" stroke="${col}" stroke-width="24"><title>${esc(it.label)}: ${it.value}</title></path>`; a0 = a1; });
  return `<svg class="chart" viewBox="0 0 ${s} ${s}" role="img" aria-label="${esc(o.ariaLabel || 'Donut chart')}" style="width:100%;max-width:${s}px;height:auto"><circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="var(--surface-3)" stroke-width="24"/>${arcs}<text x="${c}" y="${c + 6}" text-anchor="middle" style="font-size:22px;font-weight:750;fill:var(--text)">${esc(o.center ?? String(total))}</text></svg>`;
}
export const chartColor = (i: number) => COLORS[i % 6];
export function sparkline(values: number[], w = 120, h = 36): string {
  if (!values.length) return ''; const max = Math.max(...values, 1), min = Math.min(...values, 0); const X = (i: number) => (values.length === 1 ? w / 2 : (w * i) / (values.length - 1)); const Y = (v: number) => h - 4 - ((v - min) / (max - min || 1)) * (h - 8);
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${values.map((v, i) => `${X(i)},${Y(v)}`).join(' ')}" fill="none" stroke="var(--accent-ui)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
