import { signal } from '@angular/core';
import type { Host } from '@ecom/ui-angular';

/** Server-paged list state shared by the admin tables. `fetch` receives (page, pageSize, query) and returns {items,totalCount}. */
export class Paged<T = any> {
  items = signal<T[]>([]); total = signal(0); page = signal(1); loading = signal(true); error = signal(''); q = signal(''); sort = signal(''); desc = signal(false); extra = signal<Record<string, any>>({});
  constructor(private host: Host, private fetch: (p: { page: number; pageSize: number; q: string; extra: Record<string, any> }) => Promise<any>, public pageSize = 10) {}
  load() {
    this.loading.set(true); this.error.set('');
    return this.fetch({ page: this.page(), pageSize: this.pageSize, q: this.q(), extra: this.extra() }).then((r) => { const items = Array.isArray(r) ? r : r.items; this.items.set(this.sortLocal(items)); this.total.set(Array.isArray(r) ? r.length : r.totalCount ?? r.total ?? items.length); }).catch((e) => { this.error.set(e.message); this.host.toast('error', e.message); }).finally(() => this.loading.set(false));
  }
  setPage(p: number) { this.page.set(p); void this.load(); }
  search(q: string) { this.q.set(q); this.page.set(1); void this.load(); }
  setExtra(k: string, v: any) { this.extra.update((e) => ({ ...e, [k]: v })); this.page.set(1); void this.load(); }
  toggleSort(k: string) { if (this.sort() === k) this.desc.update((d) => !d); else { this.sort.set(k); this.desc.set(false); } this.items.update((i) => this.sortLocal(i)); }
  private sortLocal(items: T[]) { const k = this.sort(); if (!k) return items; const d = this.desc() ? -1 : 1; return [...items].sort((a: any, b: any) => (a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0) * d); }
}
export const num = (v: unknown) => (v === '' || v === null || v === undefined ? undefined : +(v as number));
