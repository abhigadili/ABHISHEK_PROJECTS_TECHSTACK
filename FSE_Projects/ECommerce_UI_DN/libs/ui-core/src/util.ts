import { t } from '@ecom/i18n';
export const initials = (s: string) => (s || '?').split(/[\s._@-]+/).filter(Boolean).slice(0, 2).map((x) => x[0]?.toUpperCase()).join('') || '?';
export const debounce = <A extends unknown[]>(fn: (...a: A) => void, ms = 300) => { let h: ReturnType<typeof setTimeout>; return (...a: A) => { clearTimeout(h); h = setTimeout(() => fn(...a), ms); }; };
export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export const clamp = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));

/** Badge class for any lifecycle status string coming from the backend. */
export function statusTone(s: string | null | undefined): 'ok' | 'warn' | 'err' | 'info' | 'accent' | '' {
  const v = (s || '').toLowerCase();
  if (/^(confirmed|delivered|completed|succeeded|success|paid|approved|active|refunded|restocked|ok|received|fulfilled|true)$/.test(v)) return 'ok';
  if (/(pending|processing|awaiting|created|packed|requested|refundpending|restocking|partial|compensating|reserved|open|inprogress)/.test(v)) return 'warn';
  if (/(cancel|fail|declin|reject|error|locked|denied|expired|false|inactive|hidden)/.test(v)) return 'err';
  if (/(ship|transit|out|info)/.test(v)) return 'info';
  return '';
}
export const statusLabel = (s: string | null | undefined) => t((s || '—').replace(/([a-z])([A-Z])/g, '$1 $2'));

export function passwordStrength(p: string): { score: number; label: string; color: string } {
  let s = 0; if (p.length >= 8) s++; if (p.length >= 12) s++; if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++; if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++;
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong', 'Excellent']; const colors = ['var(--danger)', 'var(--danger)', 'var(--warning)', 'var(--info)', 'var(--success)', 'var(--success)'];
  return { score: s, label: labels[s], color: colors[s] };
}

/** Deterministic, attractive SVG placeholder for products without an image. */
export function placeholderSvg(name: string, category = '', w = 640, h = 480): string {
  let hash = 0; for (const c of name + category) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
  const h1 = hash % 360, h2 = (h1 + 40 + (hash >> 8) % 60) % 360; const shape = (hash >> 4) % 3; const ini = initials(name);
  const deco = shape === 0 ? `<circle cx="${w * 0.78}" cy="${h * 0.25}" r="${h * 0.32}" fill="rgba(255,255,255,.16)"/><circle cx="${w * 0.2}" cy="${h * 0.85}" r="${h * 0.26}" fill="rgba(255,255,255,.1)"/>`
    : shape === 1 ? `<rect x="${w * 0.55}" y="-${h * 0.1}" width="${w * 0.5}" height="${h * 0.8}" rx="${h * 0.12}" transform="rotate(18 ${w * 0.7} ${h * 0.3})" fill="rgba(255,255,255,.14)"/><rect x="-${w * 0.1}" y="${h * 0.6}" width="${w * 0.5}" height="${h * 0.5}" rx="${h * 0.1}" fill="rgba(255,255,255,.1)"/>`
    : `<path d="M0 ${h * 0.7} Q ${w * 0.3} ${h * 0.45} ${w * 0.55} ${h * 0.7} T ${w} ${h * 0.6} V ${h} H0Z" fill="rgba(255,255,255,.14)"/><circle cx="${w * 0.82}" cy="${h * 0.22}" r="${h * 0.12}" fill="rgba(255,255,255,.2)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(name)}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g${hash}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h1} 62% 46%)"/><stop offset="1" stop-color="hsl(${h2} 66% 38%)"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g${hash})"/>${deco}<text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" font-family="Inter,system-ui,sans-serif" font-weight="800" font-size="${h * 0.3}" fill="rgba(255,255,255,.92)">${esc(ini)}</text>${category ? `<text x="50%" y="${h * 0.9}" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-weight="600" font-size="${h * 0.055}" letter-spacing="2" fill="rgba(255,255,255,.75)">${esc(category.toUpperCase())}</text>` : ''}</svg>`;
}
export const placeholderDataUri = (name: string, category = '') => 'data:image/svg+xml;utf8,' + encodeURIComponent(placeholderSvg(name, category));

/** JSON → syntax-highlighted HTML (escaped). */
export function jsonHtml(v: unknown, indent = 2): string {
  const s = typeof v === 'string' ? v : JSON.stringify(v, null, indent) ?? 'null';
  return esc(s).replace(/(&quot;(?:[^&]|&(?!quot;))*?&quot;)(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g, (m, str, colon, bool, num) => str ? (colon ? `<span class="k">${str}</span>${colon}` : `<span class="s">${str}</span>`) : bool ? `<span class="b">${bool}</span>` : num ? `<span class="n">${num}</span>` : m);
}
export function buildCurl(method: string, url: string, headers: Record<string, string>, body?: unknown, isForm = false): string {
  const parts = [`curl -X ${method} '${url}'`];
  for (const [k, v] of Object.entries(headers)) parts.push(`-H '${k}: ${k.toLowerCase() === 'authorization' ? v.replace(/(Bearer\s+).+/, '$1<access_token>') : v}'`);
  if (isForm) parts.push("-F 'file=@./image.png'"); else if (body !== undefined && body !== null && body !== '') parts.push(`-d '${(typeof body === 'string' ? body : JSON.stringify(body)).replace(/'/g, "'\\''")}'`);
  return parts.join(' \\\n  ');
}
export const downloadText = (name: string, text: string, mime = 'application/json') => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: mime })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
export const copyText = async (s: string) => { try { await navigator.clipboard.writeText(s); return true; } catch { const ta = document.createElement('textarea'); ta.value = s; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; } };
