export const fmtDate = (v?: string | Date | null, locale = 'en-IN') => {
  if (!v) return '';
  const d = typeof v === 'string' ? new Date(v) : v;
  return isNaN(d.getTime())
    ? String(v)
    : d.toLocaleDateString(locale, { day: '2-digit', month: 'short', year: 'numeric' });
};
export const fmtDateTime = (v?: string | Date | null, locale = 'en-IN') => {
  if (!v) return '';
  const d = typeof v === 'string' ? new Date(v) : v;
  return isNaN(d.getTime())
    ? String(v)
    : d.toLocaleString(locale, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};
export const fmtMoney = (v?: number | string | null, locale = 'en-IN', currency = 'INR') =>
  v === null || v === undefined || v === ''
    ? ''
    : new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(v));
export const fmtNumber = (v?: number | null, locale = 'en-IN') =>
  v === null || v === undefined ? '' : new Intl.NumberFormat(locale).format(v);
export const initials = (name?: string) =>
  (name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
export const titleCase = (s?: string) =>
  (s || '')
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
export const today = () => new Date().toISOString().slice(0, 10);
export const debounce = <F extends (...a: any[]) => void>(fn: F, ms = 300) => {
  let t: any;
  return (...a: Parameters<F>) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
};
export const download = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
};
