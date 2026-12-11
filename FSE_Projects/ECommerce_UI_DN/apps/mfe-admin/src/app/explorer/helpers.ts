import type { EndpointInfo, Schema } from '@ecom/api-contract';

export interface SchemaRow { path: string; type: string; required: boolean; description: string; extra: string }
/** Flattens a JSON-schema-ish object into table rows ("items[].sku", "address.city" …). */
export function flatten(s: Schema | null | undefined, prefix = '', depth = 0, req = false, out: SchemaRow[] = []): SchemaRow[] {
  if (!s || depth > 5) return out;
  const type = s.type === 'array' ? `array<${s.items?.type || 'object'}>` : (s.type || 'object') + (s.format ? `(${s.format})` : '');
  const extra = [s.enum ? 'enum: ' + s.enum.join(' | ') : '', s.nullable ? 'nullable' : '', s.minLength != null ? 'min ' + s.minLength : '', s.maxLength != null ? 'max ' + s.maxLength : '', s.minimum != null ? '≥ ' + s.minimum : '', s.maximum != null ? '≤ ' + s.maximum : ''].filter(Boolean).join(', ');
  if (prefix) out.push({ path: prefix, type, required: req, description: s.description || '', extra });
  if (s.type === 'array' && s.items) flatten(s.items, prefix + '[]', depth + 1, false, out);
  else if (s.properties) for (const [k, v] of Object.entries(s.properties)) flatten(v, prefix ? prefix + '.' + k : k, depth + 1, !!s.required?.includes(k), out);
  else if (!prefix && s.type) out.push({ path: '(value)', type, required: false, description: s.description || '', extra });
  return out;
}
export const isDestructive = (e: EndpointInfo) => e.method === 'DELETE' || e.method === 'PUT' || e.method === 'PATCH' || (e.method === 'POST' && !/price-check|validate|client-logs|auth\/(login|refresh|forgot|confirm)|connect\/|shipments\/rates/.test(e.path));
export const previewOnlyReason = (e: EndpointInfo): string => (e.internal ? 'Internal service-to-service endpoint: not routed through the gateway.' : e.needsCookie ? 'Uses the identity cookie / browser redirect flow; cannot be exercised with a bearer token.' : '');
export const authLabel = (a: string) => (a === 'anonymous' ? 'Public' : a === 'user' ? 'Signed-in user' : a.replace('policy:', '').replace('AdminOnly', 'Admin only').replace('StaffOrService', 'Staff or service').replace('ServiceOnly', 'Service only').replace('Staff', 'Staff (Admin/Manager)'));
export const authTone = (a: string) => (a === 'anonymous' ? 'ok' : a === 'user' ? 'info' : 'warn');
export const sampleValue = (p: { type: string; example?: unknown; default?: unknown; enum?: unknown[]; name: string }) => (p.example !== undefined && p.example !== 'string' ? String(p.example) : p.default !== undefined ? String(p.default) : p.enum?.length ? String(p.enum[0]) : '');

// -- remembered real ids (harvested from earlier responses) so path parameters can be pre-filled with data that exists --
const IDS = 'ecom.explorer.ids';
export const knownIds = (): Record<string, string> => { try { return JSON.parse(localStorage.getItem(IDS) || '{}'); } catch { return {}; } };
export function harvestIds(e: EndpointInfo, body: any) {
  const first = Array.isArray(body) ? body[0] : body?.items?.[0] ?? (body && typeof body === 'object' ? body : null); if (!first || typeof first !== 'object') return;
  const ids = knownIds(); const tag = e.service;
  if (first.id) ids[tag + ':id'] = first.id; if (first.productId) ids['productId'] = first.productId; if (first.orderId) ids['orderId'] = first.orderId; if (first.trackingNumber) ids['trackingNumber'] = first.trackingNumber; if (first.sku) ids['sku'] = first.sku; if (tag === 'catalog' && first.id && /products/.test(e.path)) ids['productId'] = first.id; if (first.userId) ids['userId'] = first.userId;
  try { localStorage.setItem(IDS, JSON.stringify(ids)); } catch { /* quota */ }
}
export const suggestPath = (e: EndpointInfo, name: string): string => { const ids = knownIds(); return ids[name] || (name === 'id' ? ids[e.service + ':id'] : '') || ''; };

export interface HistoryEntry { ts: number; id: string; method: string; url: string; status: number; ms: number; path: Record<string, string>; query: Record<string, string>; header: Record<string, string>; body: string; preview: string }
const H = 'ecom.explorer.history';
export const loadHistory = (): HistoryEntry[] => { try { return JSON.parse(localStorage.getItem(H) || '[]'); } catch { return []; } };
export const saveHistory = (h: HistoryEntry[]) => { try { localStorage.setItem(H, JSON.stringify(h.slice(0, 30))); } catch { /* quota */ } };
