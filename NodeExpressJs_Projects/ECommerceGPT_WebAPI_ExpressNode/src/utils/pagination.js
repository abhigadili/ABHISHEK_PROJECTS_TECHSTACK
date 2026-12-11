/** Query-string helpers: page/pageSize, whitelisted sorting ("sort=-price,name"), comma lists. */
export const parsePage = (q) => ({
  page: Math.max(parseInt(q.page) || 1, 1),
  pageSize: Math.min(Math.max(parseInt(q.pageSize) || 20, 1), 100),
});
export function parseSort(sort, allowed, fallback = [["id", "DESC"]]) {
  if (!sort) return fallback;
  const out = String(sort)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => [s.replace(/^-/, ""), s.startsWith("-") ? "DESC" : "ASC"])
    .filter(([f]) => allowed.includes(f));
  return out.length ? out : fallback;
}
export const csv = (v) =>
  v === undefined || v === ""
    ? []
    : String(v)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
