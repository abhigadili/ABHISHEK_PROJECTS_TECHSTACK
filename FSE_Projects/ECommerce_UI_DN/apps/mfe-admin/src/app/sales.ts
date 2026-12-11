import { Component, OnInit, inject, signal } from '@angular/core';
import { api } from '@ecom/api-contract';
import { fmtDate, fmtMoney } from '@ecom/i18n';
import { DialogComponent, FormDialogComponent, Host, PageHeaderComponent, PagerComponent, StatComponent, StatusComponent, TableComponent, TPipe, type Col, type Field } from '@ecom/ui-angular';
import { Paged } from './util';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled', 'PartiallyReturned', 'Returned'];

@Component({
  selector: 'ecom-orders', standalone: true, imports: [DialogComponent, PageHeaderComponent, PagerComponent, StatComponent, StatusComponent, TableComponent, TPipe],
  template: `<ecom-page-header title="Orders & payments" subtitle="Every order placed in the shop"/>
  <div class="grid kpi mb-2">@if (ostats()) { <ecom-stat label="Orders" [value]="ostats().totalOrders" icon="receipt"/><ecom-stat label="Revenue" [value]="m(ostats().revenue)" icon="wallet"/> } @if (pstats()) { <ecom-stat label="Total refunded" [value]="m(pstats().totalRefunded)" icon="refund"/> }</div>
  <div class="tabs mb-1" role="tablist"><button class="tab" role="tab" [attr.aria-selected]="tab() === 'orders'" (click)="tab.set('orders')">{{ 'Orders' | t }}</button><button class="tab" role="tab" [attr.aria-selected]="tab() === 'payments'" (click)="tab.set('payments'); pay.load()">{{ 'Payments' | t }}</button></div>
  @if (tab() === 'orders') {
   <div class="row mb-1"><input class="input" style="max-width:300px" type="search" [attr.aria-label]="'Search orders' | t" [placeholder]="'Order no. or e-mail…' | t" (input)="onSearch($any($event.target).value)"/><select class="select" style="width:auto" [attr.aria-label]="'Status' | t" (change)="p.setExtra('status', $any($event.target).value || undefined)"><option value="">{{ 'All statuses' | t }}</option>@for (s of statuses; track s) { <option [value]="s">{{ s | t }}</option> }</select><input class="input" style="width:150px" type="date" [attr.aria-label]="'From' | t" (change)="p.setExtra('from', $any($event.target).value || undefined)"/><input class="input" style="width:150px" type="date" [attr.aria-label]="'To' | t" (change)="p.setExtra('to', $any($event.target).value || undefined)"/></div>
   <ecom-table [columns]="cols" [rows]="p.items()" [loading]="p.loading()" [clickable]="true" (rowClick)="open($event)" [sort]="p.sort()" [desc]="p.desc()" (sortBy)="p.toggleSort($event)"/>
   <ecom-pager [page]="p.page()" [pageSize]="p.pageSize" [total]="p.total()" (pageChange)="p.setPage($event)"/> }
  @else { <ecom-table [columns]="pcols" [rows]="pay.items()" [loading]="pay.loading()"/><ecom-pager [page]="pay.page()" [pageSize]="pay.pageSize" [total]="pay.total()" (pageChange)="pay.setPage($event)"/> }
  @if (detail(); as d) { <ecom-dialog [title]="'Order ' + d.o.orderNumber" size="xl" (closed)="detail.set(null)">
    <div class="row mb-1"><ecom-status [value]="d.o.status"/><span class="muted small">{{ date(d.o.createdAt) }}</span><span class="spacer"></span><strong>{{ m(d.o.total) }}</strong></div>
    <div class="grid cols-2"><div class="card"><h4 style="margin-top:0">{{ 'Items' | t }}</h4>@for (i of d.o.items; track i.id) { <div class="price-line"><span>{{ i.name }} × {{ i.quantity }}</span><span>{{ m(i.lineTotal) }}</span></div> }<div class="price-line"><span>{{ 'Shipping' | t }}</span><span>{{ m(d.o.shippingCost) }}</span></div></div>
    <div class="card"><h4 style="margin-top:0">{{ 'Delivery' | t }}</h4><div>{{ d.o.shippingAddress?.fullName }}<br>{{ d.o.shippingAddress?.line1 }}, {{ d.o.shippingAddress?.city }} {{ d.o.shippingAddress?.postalCode }}</div><div class="small muted mt-1">{{ d.o.carrier }} · {{ d.o.trackingNumber }}</div></div></div>
    <div class="card mt-2"><h4 style="margin-top:0">{{ 'Order processing (saga)' | t }}</h4><div class="mono small">{{ d.o.saga?.history }}</div>@if (d.o.failureReason) { <div class="alert err mt-1"><div class="grow">{{ d.o.failureReason }}</div></div> }</div>
    @if (d.b) { <div class="card mt-2"><h4 style="margin-top:0">{{ 'Aggregated bundle (gateway)' | t }}</h4><div class="small muted">{{ 'Order + payment + shipment in one call' | t }}</div><div class="row mt-1"><span>{{ 'Payment' | t }}: <ecom-status [value]="d.b.payment?.status"/></span><span>{{ 'Shipment' | t }}: <ecom-status [value]="d.b.shipment?.status"/></span></div></div> }</ecom-dialog> }`,
})
export class OrdersComponent implements OnInit {
  host = inject(Host); tab = signal<'orders' | 'payments'>('orders'); ostats = signal<any>(null); pstats = signal<any>(null); detail = signal<any>(null); m = fmtMoney; date = (s: string) => fmtDate(s, true); statuses = ORDER_STATUSES;
  p = new Paged(this.host, ({ page, pageSize, q, extra }) => api.order.getOrders({ query: { page, pageSize, q: q || undefined, status: extra['status'], from: extra['from'], to: extra['to'] } }));
  pay = new Paged(this.host, ({ page, pageSize }) => api.payment.getPayments({ query: { page, pageSize } }));
  cols: Col[] = [{ key: 'orderNumber', label: 'Order', sortable: true }, { key: 'userEmail', label: 'Customer' }, { key: 'status', label: 'Status', html: (r) => `<span class="badge">${this.host.t(r.status)}</span>` }, { key: 'itemCount', label: 'Items', align: 'right' }, { key: 'total', label: 'Total', align: 'right', sortable: true, format: (r) => fmtMoney(r.total) }, { key: 'paymentMethod', label: 'Payment' }, { key: 'createdAt', label: 'Placed', sortable: true, format: (r) => fmtDate(r.createdAt, true) }];
  pcols: Col[] = [{ key: 'transactionRef', label: 'Reference' }, { key: 'method', label: 'Method' }, { key: 'status', label: 'Status', html: (r) => `<span class="badge">${this.host.t(r.status)}</span>` }, { key: 'amount', label: 'Amount', align: 'right', format: (r) => fmtMoney(r.amount) }, { key: 'refundedAmount', label: 'Refunded', align: 'right', format: (r) => fmtMoney(r.refundedAmount) }, { key: 'createdAt', label: 'Date', format: (r) => fmtDate(r.createdAt, true) }];
  ngOnInit() { void this.p.load(); api.order.getOrdersStats<any>().then((s) => this.ostats.set(s)).catch(() => undefined); api.payment.getPaymentsStats<any>().then((s) => this.pstats.set(s)).catch(() => undefined); }
  private t: any; onSearch(v: string) { clearTimeout(this.t); this.t = setTimeout(() => this.p.search(v), 300); }
  async open(r: any) { try { const [o, b] = await Promise.all([api.order.getOrdersById<any>({ path: { id: r.id } }), api.gateway.getAggregateOrdersById<any>({ path: { id: r.id } }).catch(() => null)]); this.detail.set({ o, b }); } catch (e: any) { this.host.toast('error', e.message); } }
}

const SHIP_STATUSES = ['Created', 'PickedUp', 'InTransit', 'OutForDelivery', 'Delivered', 'Failed'];
@Component({
  selector: 'ecom-shipments', standalone: true, imports: [FormDialogComponent, PageHeaderComponent, PagerComponent, TableComponent, TPipe],
  template: `<ecom-page-header title="Shipments" subtitle="Move parcels through the delivery pipeline"/>
  <div class="row mb-1"><select class="select" style="width:auto" [attr.aria-label]="'Status' | t" (change)="p.setExtra('status', $any($event.target).value || undefined)"><option value="">{{ 'All statuses' | t }}</option>@for (s of statuses; track s) { <option [value]="s">{{ s | t }}</option> }</select></div>
  <ecom-table [columns]="cols" [rows]="p.items()" [loading]="p.loading()"><ng-template #actions let-r><button class="btn sm" (click)="upd.set(r)">{{ 'Update status' | t }}</button></ng-template></ecom-table>
  <ecom-pager [page]="p.page()" [pageSize]="p.pageSize" [total]="p.total()" (pageChange)="p.setPage($event)"/>
  @if (upd(); as r) { <ecom-form-dialog [title]="'Update ' + r.trackingNumber" [fields]="fields" [value]="{ status: r.status }" [submit]="save(r)" (closed)="upd.set(null)" (saved)="upd.set(null); p.load()"/> }`,
})
export class ShipmentsComponent implements OnInit {
  host = inject(Host); upd = signal<any>(null); statuses = SHIP_STATUSES;
  p = new Paged(this.host, ({ page, pageSize, extra }) => api.shipping.getShipments({ query: { page, pageSize, status: extra['status'] } }));
  cols: Col[] = [{ key: 'trackingNumber', label: 'Tracking' }, { key: 'carrier', label: 'Carrier' }, { key: 'status', label: 'Status', html: (r) => `<span class="badge info">${this.host.t(r.status)}</span>` }, { key: 'cost', label: 'Cost', align: 'right', format: (r) => fmtMoney(r.cost) }, { key: 'estimatedDelivery', label: 'ETA', format: (r) => fmtDate(r.estimatedDelivery) }];
  fields: Field[] = [{ key: 'status', label: 'Status', type: 'select', required: true, options: SHIP_STATUSES.map((s) => ({ value: s, label: s })), full: true }, { key: 'note', label: 'Note', full: true }];
  ngOnInit() { void this.p.load(); }
  save = (r: any) => async (v: Record<string, any>) => { await api.shipping.postShipmentsByIdStatus({ path: { id: r.id }, body: { status: v['status'], note: v['note'] } }); this.host.toast('success', this.host.t('Shipment updated')); };
}

@Component({
  selector: 'ecom-returns', standalone: true, imports: [DialogComponent, FormDialogComponent, PageHeaderComponent, PagerComponent, StatusComponent, TableComponent, TPipe],
  template: `<ecom-page-header title="Returns & refunds" subtitle="Review and process customer return requests"/>
  <div class="row mb-1"><select class="select" style="width:auto" [attr.aria-label]="'Status' | t" (change)="p.setExtra('status', $any($event.target).value || undefined)"><option value="">{{ 'All statuses' | t }}</option>@for (s of statuses; track s) { <option [value]="s">{{ s | t }}</option> }</select></div>
  <ecom-table [columns]="cols" [rows]="p.items()" [loading]="p.loading()" [clickable]="true" (rowClick)="open($event)"><ng-template #actions let-r>@if (r.status === 'Requested') { <button class="btn sm primary" (click)="act.set({ r, kind: 'Approve' })">{{ 'Approve' | t }}</button> <button class="btn sm danger" (click)="act.set({ r, kind: 'Reject' })">{{ 'Reject' | t }}</button> } @else if (r.status === 'Approved') { <button class="btn sm primary" (click)="act.set({ r, kind: 'Receive' })">{{ 'Mark received' | t }}</button> }</ng-template></ecom-table>
  <ecom-pager [page]="p.page()" [pageSize]="p.pageSize" [total]="p.total()" (pageChange)="p.setPage($event)"/>
  @if (act(); as a) { <ecom-form-dialog [title]="a.kind + ' return ' + a.r.orderNumber" [fields]="noteFields" [submit]="doAct(a)" (closed)="act.set(null)" (saved)="act.set(null); p.load()"/> }
  @if (detail(); as d) { <ecom-dialog [title]="'Return ' + d.orderNumber" (closed)="detail.set(null)"><div class="row mb-1"><ecom-status [value]="d.status"/><span class="spacer"></span><strong>{{ m(d.refundAmount) }}</strong></div><p>{{ d.reason }}</p>@if (d.decisionNote) { <div class="alert info"><div class="grow">{{ d.decisionNote }}</div></div> }<div class="small muted mt-1">{{ d.items?.length }} {{ 'item(s)' | t }} · {{ d.isCancellation ? ('Cancellation' | t) : ('Return' | t) }}</div></ecom-dialog> }`,
})
export class ReturnsComponent implements OnInit {
  host = inject(Host); act = signal<any>(null); detail = signal<any>(null); m = fmtMoney; statuses = ['Requested', 'Approved', 'Rejected', 'Completed'];
  p = new Paged(this.host, ({ page, pageSize, extra }) => api.order.getReturns({ query: { page, pageSize, status: extra['status'] } }));
  cols: Col[] = [{ key: 'orderNumber', label: 'Order' }, { key: 'userEmail', label: 'Customer' }, { key: 'status', label: 'Status', html: (r) => `<span class="badge">${this.host.t(r.status)}</span>` }, { key: 'reason', label: 'Reason' }, { key: 'refundAmount', label: 'Refund', align: 'right', format: (r) => fmtMoney(r.refundAmount) }, { key: 'createdAt', label: 'Requested', format: (r) => fmtDate(r.createdAt) }];
  noteFields: Field[] = [{ key: 'note', label: 'Decision note', type: 'textarea', rows: 3, full: true, maxLength: 300 }];
  ngOnInit() { void this.p.load(); }
  open(r: any) { api.order.getReturnsById<any>({ path: { id: r.id } }).then((d) => this.detail.set(d)).catch((e) => this.host.toast('error', e.message)); }
  doAct = (a: any) => async (v: Record<string, any>) => { const body = { note: v['note'] || '' }; const path = { id: a.r.id }; if (a.kind === 'Approve') await api.order.postReturnsByIdApprove({ path, body }); else if (a.kind === 'Reject') await api.order.postReturnsByIdReject({ path, body }); else await api.order.postReturnsByIdReceive({ path, body }); this.host.toast('success', this.host.t('Return updated')); };
}
