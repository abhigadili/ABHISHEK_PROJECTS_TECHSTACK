import { Component, OnInit, inject, signal } from '@angular/core';
import { api } from '@ecom/api-contract';
import { fmtDate } from '@ecom/i18n';
import { DialogComponent, FormDialogComponent, Host, PageHeaderComponent, PagerComponent, TableComponent, TPipe, type Col, type Field } from '@ecom/ui-angular';
import { Paged } from './util';

@Component({
  selector: 'ecom-inventory', standalone: true, imports: [DialogComponent, FormDialogComponent, PageHeaderComponent, PagerComponent, TableComponent, TPipe],
  template: `<ecom-page-header title="Inventory" subtitle="Stock levels and adjustments"/>
  @if (low().length) { <div class="alert warn mb-1" role="status"><div class="grow"><strong>{{ 'Low stock' | t }}: {{ low().length }}</strong> · @for (x of low().slice(0, 5); track x.productId) { <span class="badge warn" style="margin-inline-end:6px">{{ x.sku }} ({{ x.available }})</span> }</div></div> }
  <div class="row mb-1"><input class="input" style="max-width:320px" type="search" [attr.aria-label]="'Search inventory' | t" [placeholder]="'Search SKU or name…' | t" (input)="onSearch($any($event.target).value)"/><label class="check"><input type="checkbox" (change)="p.setExtra('lowOnly', $any($event.target).checked || undefined)"/> {{ 'Low stock only' | t }}</label></div>
  <ecom-table [columns]="cols" [rows]="p.items()" [loading]="p.loading()" [sort]="p.sort()" [desc]="p.desc()" (sortBy)="p.toggleSort($event)"><ng-template #actions let-r><button class="btn sm" (click)="adjust.set(r)">{{ 'Adjust' | t }}</button> <button class="btn sm" (click)="history(r)">{{ 'History' | t }}</button></ng-template></ecom-table>
  <ecom-pager [page]="p.page()" [pageSize]="p.pageSize" [total]="p.total()" (pageChange)="p.setPage($event)"/>
  @if (adjust(); as r) { <ecom-form-dialog [title]="'Adjust stock – ' + r.name" [fields]="fields" [value]="{ delta: 0 }" [submit]="doAdjust(r)" (closed)="adjust.set(null)" (saved)="adjust.set(null); p.load(); loadLow()"/> }
  @if (hist(); as h) { <ecom-dialog [title]="'Stock movements – ' + h.r.name" size="wide" (closed)="hist.set(null)"><div class="small muted mb-1">{{ 'Detail' | t }}: {{ 'On hand' | t }} {{ h.d?.quantityOnHand }} · {{ 'Reserved' | t }} {{ h.d?.reserved }} · {{ 'Available' | t }} {{ h.d?.available }}</div><ecom-table [columns]="mcols" [rows]="h.rows"/></ecom-dialog> }`,
})
export class InventoryComponent implements OnInit {
  host = inject(Host); adjust = signal<any>(null); hist = signal<any>(null); low = signal<any[]>([]);
  p = new Paged(this.host, ({ page, pageSize, q, extra }) => api.inventory.getInventory({ query: { page, pageSize, q: q || undefined, lowOnly: extra['lowOnly'] } }));
  cols: Col[] = [{ key: 'sku', label: 'SKU', sortable: true }, { key: 'name', label: 'Product', sortable: true }, { key: 'quantityOnHand', label: 'On hand', align: 'right', sortable: true }, { key: 'reserved', label: 'Reserved', align: 'right' }, { key: 'available', label: 'Available', align: 'right', sortable: true }, { key: 'reorderLevel', label: 'Reorder at', align: 'right' }, { key: 'isLow', label: 'Level', html: (r) => `<span class="badge ${r.available === 0 ? 'err' : r.isLow ? 'warn' : 'ok'}">${this.host.t(r.available === 0 ? 'Out' : r.isLow ? 'Low' : 'OK')}</span>` }];
  mcols: Col[] = [{ key: 'createdAt', label: 'When', format: (r) => fmtDate(r.createdAt, true) }, { key: 'kind', label: 'Kind' }, { key: 'delta', label: 'Change', align: 'right', html: (r) => `<strong style="color:var(${r.delta < 0 ? '--danger' : '--success'})">${r.delta > 0 ? '+' : ''}${r.delta}</strong>` }, { key: 'reason', label: 'Reason', format: (r) => r.reason || '—' }];
  fields: Field[] = [{ key: 'delta', label: 'Change (+/−)', type: 'number', required: true, hint: 'Positive adds stock, negative removes', full: true }, { key: 'reason', label: 'Reason', required: true, maxLength: 200, full: true }];
  ngOnInit() { void this.p.load(); this.loadLow(); }
  loadLow() { api.inventory.getInventoryLowStock<any[]>().then((r) => this.low.set(r || [])).catch(() => this.low.set([])); }
  private t: any; onSearch(v: string) { clearTimeout(this.t); this.t = setTimeout(() => this.p.search(v), 300); }
  doAdjust = (r: any) => async (v: Record<string, any>) => { if (!+v['delta']) throw new Error(this.host.t('Enter a non-zero change')); await api.inventory.postInventoryByProductIdAdjust({ path: { productId: r.productId }, body: { delta: +v['delta'], reason: v['reason'] } }); this.host.toast('success', this.host.t('Stock adjusted')); };
  async history(r: any) { try { const [rows, d] = await Promise.all([api.inventory.getInventoryByProductIdMovements<any[]>({ path: { productId: r.productId } }), api.inventory.getInventoryByProductId<any>({ path: { productId: r.productId } })]); this.hist.set({ r, rows, d }); } catch (e: any) { this.host.toast('error', e.message); } }
}
