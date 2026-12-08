import { MODELS, type EndpointInfo } from './endpoints.generated';

/** Helpers behind the API Explorer: turn a Java type expression (e.g. `PageResponse<LeaveView>`) into a field table and a sample payload. */
export interface TypeRow {
  name: string;
  type: string;
  required: boolean;
  depth: number;
}
export type SampleCtx = Record<string, unknown>;

const splitTop = (s: string): string[] => {
  const out: string[] = [];
  let d = 0;
  let cur = '';
  for (const ch of s) {
    if (ch === '<') d++;
    if (ch === '>') d--;
    if (ch === ',' && d === 0) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  if (cur) out.push(cur);
  return out;
};
export const parseType = (t: string): { base: string; args: string[] } => {
  const i = t.indexOf('<');
  if (i < 0) return { base: t.replace(/\[\]$/, ''), args: [] };
  return { base: t.slice(0, i), args: splitTop(t.slice(i + 1, t.lastIndexOf('>'))) };
};
const isArr = (t: string) => /^(List|Set|Collection)</.test(t) || t.endsWith('[]');
const today = () => new Date().toISOString().slice(0, 10);

const scalar = (base: string, field: string, ctx: SampleCtx): unknown => {
  if (field in ctx) return ctx[field];
  const f = field.toLowerCase();
  switch (base) {
    case 'String':
      if (f.includes('email')) return 'user@example.com';
      if (f.includes('phone') || f.includes('mobile')) return '+91 90000 00000';
      if (f.includes('password')) return 'Passw0rd!';
      if (f.includes('username')) return 'jdoe';
      if (f === 'status') return 'ACTIVE';
      if (f.endsWith('id') && f !== 'valid') return ctx['id'] ?? '00000000-0000-0000-0000-000000000001';
      if (f.includes('date')) return today();
      if (f.includes('name') || f.includes('title'))
        return (
          'Sample ' +
          (field
            .replace(/([A-Z])/g, ' $1')
            .toLowerCase()
            .trim() || 'value')
        );
      if (
        f.includes('comment') ||
        f.includes('reason') ||
        f.includes('remarks') ||
        f.includes('description') ||
        f.includes('message') ||
        f.includes('body')
      )
        return 'Sample text';
      return 'string';
    case 'Integer':
    case 'int':
    case 'Long':
    case 'long':
    case 'Short':
    case 'short':
      return f.includes('page') ? 0 : f.includes('size') ? 20 : f.includes('percent') ? 50 : 1;
    case 'Double':
    case 'double':
    case 'Float':
    case 'float':
    case 'BigDecimal':
    case 'Number':
      return 100.5;
    case 'Boolean':
    case 'boolean':
      return true;
    case 'LocalDate':
      return today();
    case 'LocalTime':
      return '09:30:00';
    case 'LocalDateTime':
      return new Date().toISOString().slice(0, 19);
    case 'Instant':
      return new Date().toISOString();
    case 'YearMonth':
      return today().slice(0, 7);
    case 'UUID':
      return '00000000-0000-0000-0000-000000000001';
    case 'Object':
    case 'JsonNode':
      return {};
    default:
      return null;
  }
};

export const sampleOf = (t: string | undefined, ctx: SampleCtx = {}, field = '', depth = 0): unknown => {
  if (!t) return undefined;
  if (t === 'multipart:file') return '(multipart/form-data: file part)';
  const { base, args } = parseType(t);
  if (isArr(t)) return depth > 3 ? [] : [sampleOf(args[0] ?? t.replace(/\[\]$/, ''), ctx, field, depth + 1)];
  if (base === 'Map') return { key: sampleOf(args[1] ?? 'Object', ctx, field, depth + 1) };
  if (base === 'PageResponse' || base === 'Page')
    return {
      content: [sampleOf(args[0], ctx, field, depth + 1)],
      page: 0,
      size: 20,
      totalElements: 1,
      totalPages: 1,
      last: true,
    };
  const m = MODELS[base];
  if (m?.enum) return m.enum[0];
  if (m?.fields) {
    if (depth > 3) return {};
    const o: Record<string, unknown> = {};
    for (const f of m.fields) o[f.name] = sampleOf(f.type, ctx, f.name, depth + 1);
    return o;
  }
  return scalar(base, field, ctx);
};

export const rowsOf = (t: string | undefined, depth = 0, seen: string[] = []): TypeRow[] => {
  if (!t || t === 'multipart:file') return [];
  const { base, args } = parseType(t);
  const inner = isArr(t)
    ? args[0] ?? t.replace(/\[\]$/, '')
    : base === 'PageResponse' || base === 'Page'
    ? args[0]
    : base === 'Map'
    ? undefined
    : t;
  const out: TypeRow[] = [];
  if (base === 'PageResponse' || base === 'Page') {
    out.push(
      { name: 'content', type: `${args[0]}[]`, required: false, depth },
      { name: 'page', type: 'int', required: false, depth },
      { name: 'size', type: 'int', required: false, depth },
      { name: 'totalElements', type: 'long', required: false, depth },
      { name: 'totalPages', type: 'int', required: false, depth },
      { name: 'last', type: 'boolean', required: false, depth }
    );
    return out;
  }
  const b = inner ? parseType(inner).base : '';
  const m = MODELS[b];
  if (m?.fields && !seen.includes(b) && depth < 2)
    for (const f of m.fields) {
      out.push({ name: f.name, type: f.type, required: f.required, depth });
      const fb = parseType(isArr(f.type) ? parseType(f.type).args[0] ?? '' : f.type).base;
      if (MODELS[fb]?.fields) out.push(...rowsOf(f.type, depth + 1, [...seen, b]).map((r) => ({ ...r, name: r.name })));
    }
  return out;
};

export const typeLabel = (t: string | undefined): string =>
  !t
    ? 'none'
    : t === 'multipart:file'
    ? 'multipart/form-data (file)'
    : t.replace(/PageResponse<(.+)>/, 'Page of $1').replace(/List<(.+)>/, '$1[]');

/** Public view of an endpoint's contract for the Preview popup. */
export const contractOf = (e: EndpointInfo, ctx: SampleCtx = {}) => ({
  pathParams: (e.params ?? []).filter((p) => p.in === 'path'),
  queryParams: (e.params ?? []).filter((p) => p.in === 'query'),
  requestRows: rowsOf(e.req),
  responseRows: rowsOf(e.res),
  requestSample: e.req ? sampleOf(e.req, ctx) : undefined,
  responseSample: e.res ? sampleOf(e.res, ctx) : undefined,
});
