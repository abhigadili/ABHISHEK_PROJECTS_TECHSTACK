import { Component, OnInit, inject, signal } from '@angular/core';
import { api } from '@ecom/api-contract';
import { fmtDate } from '@ecom/i18n';
import { DialogComponent, FormDialogComponent, Host, PageHeaderComponent, PagerComponent, TableComponent, TPipe, type Col, type Field } from '@ecom/ui-angular';
import { Paged } from './util';

@Component({
  selector: 'ecom-customers', standalone: true, imports: [DialogComponent, PageHeaderComponent, PagerComponent, TableComponent, TPipe],
  template: `<ecom-page-header title="Customers" subtitle="Customer profiles (read-only)"/>
  <div class="row mb-1"><input class="input" style="max-width:320px" type="search" [attr.aria-label]="'Search customers' | t" [placeholder]="'Search…' | t" (input)="onSearch($any($event.target).value)"/></div>
  <ecom-table [columns]="cols" [rows]="p.items()" [loading]="p.loading()" [clickable]="true" (rowClick)="open($event)"/><ecom-pager [page]="p.page()" [pageSize]="p.pageSize" [total]="p.total()" (pageChange)="p.setPage($event)"/>
  @if (d(); as c) { <ecom-dialog [title]="c.firstName + ' ' + c.lastName" (closed)="d.set(null)"><div class="col"><div><span class="muted">{{ 'E-mail' | t }}:</span> {{ c.email }}</div><div><span class="muted">{{ 'Phone' | t }}:</span> {{ c.phone || '—' }}</div><div><span class="muted">{{ 'Addresses' | t }}:</span> {{ c.addresses?.length || 0 }}</div></div></ecom-dialog> }`,
})
export class CustomersComponent implements OnInit {
  host = inject(Host); d = signal<any>(null);
  p = new Paged(this.host, ({ page, pageSize, q }) => api.customer.getCustomers({ query: { page, pageSize, q: q || undefined } }));
  cols: Col[] = [{ key: 'userName', label: 'Username' }, { key: 'email', label: 'E-mail' }, { key: 'firstName', label: 'Name', format: (r) => `${r.firstName ?? ''} ${r.lastName ?? ''}` }, { key: 'phone', label: 'Phone', format: (r) => r.phone || '—' }];
  ngOnInit() { void this.p.load(); }
  private t: any; onSearch(v: string) { clearTimeout(this.t); this.t = setTimeout(() => this.p.search(v), 300); }
  open(r: any) { api.customer.getCustomersById<any>({ path: { id: r.id } }).then((c) => this.d.set(c)).catch((e) => this.host.toast('error', e.message)); }
}

@Component({
  selector: 'ecom-reviews-admin', standalone: true, imports: [PageHeaderComponent, TableComponent, TPipe],
  template: `<ecom-page-header title="Review moderation" subtitle="Hide or restore customer reviews"/>
  @if (stats()) { <div class="row mb-2"><span class="badge accent">{{ stats().totalReviews }} {{ 'reviews' | t }}</span><span class="badge accent">{{ stats().averageRating.toFixed(1) }} ★</span></div> }
  <div class="field mb-2" style="max-width:420px"><label for="pr">{{ 'Product' | t }}</label><select id="pr" class="select" (change)="pick($any($event.target).value)"><option value="">{{ 'Choose a product…' | t }}</option>@for (p of products(); track p.id) { <option [value]="p.id">{{ p.name }} ({{ p.ratingCount }})</option> }</select></div>
  @if (pid()) { <ecom-table [columns]="cols" [rows]="rows()" [loading]="loading()" emptyText="No reviews for this product"><ng-template #actions let-r><button class="btn sm" [class.danger]="!r.isHidden" (click)="moderate(r)">{{ (r.isHidden ? 'Restore' : 'Hide') | t }}</button></ng-template></ecom-table> }`,
})
export class ReviewsAdminComponent implements OnInit {
  host = inject(Host); stats = signal<any>(null); products = signal<any[]>([]); pid = signal(''); rows = signal<any[]>([]); loading = signal(false);
  cols: Col[] = [{ key: 'rating', label: 'Rating', format: (r) => '★'.repeat(r.rating) }, { key: 'title', label: 'Title' }, { key: 'comment', label: 'Comment' }, { key: 'createdAt', label: 'Date', format: (r) => fmtDate(r.createdAt) }, { key: 'isHidden', label: 'Visibility', html: (r) => `<span class="badge ${r.isHidden ? 'err' : 'ok'}">${this.host.t(r.isHidden ? 'Hidden' : 'Visible')}</span>` }];
  ngOnInit() { api.review.getReviewsStats<any>().then((s) => this.stats.set(s)).catch(() => undefined); api.catalog.getProducts<any>({ query: { sort: 'rating', desc: true, pageSize: 50 } }).then((r) => this.products.set(r.items.filter((p: any) => p.ratingCount > 0))); }
  pick(id: string) { this.pid.set(id); if (id) this.load(); }
  load() { this.loading.set(true); api.review.getReviewsProductByProductId<any>({ path: { productId: this.pid() }, query: { pageSize: 50 } }).then((r) => this.rows.set(r.items)).finally(() => this.loading.set(false)); }
  moderate(r: any) { api.review.postReviewsByIdModerate({ path: { id: r.id }, query: { hide: !r.isHidden } }).then(() => { this.host.toast('success', this.host.t('Review updated')); this.load(); }).catch((e) => this.host.toast('error', e.message)); }
}

@Component({
  selector: 'ecom-audit', standalone: true, imports: [PageHeaderComponent, PagerComponent, TableComponent, TPipe],
  template: `<ecom-page-header title="Audit & notifications" subtitle="Who did what, and what was sent to customers"/>
  <div class="tabs mb-1" role="tablist"><button class="tab" role="tab" [attr.aria-selected]="tab() === 'audit'" (click)="tab.set('audit')">{{ 'Audit log' | t }}</button><button class="tab" role="tab" [attr.aria-selected]="tab() === 'sent'" (click)="tab.set('sent'); sent.load()">{{ 'Sent notifications' | t }}</button></div>
  @if (tab() === 'audit') { <ecom-table [columns]="acols" [rows]="audit.items()" [loading]="audit.loading()"/><ecom-pager [page]="audit.page()" [pageSize]="audit.pageSize" [total]="audit.total()" (pageChange)="audit.setPage($event)"/> }
  @else { <div class="row mb-1"><select class="select" style="width:auto" [attr.aria-label]="'Type' | t" (change)="sent.setExtra('type', $any($event.target).value || undefined)"><option value="">{{ 'All types' | t }}</option>@for (t of types; track t) { <option [value]="t">{{ t }}</option> }</select></div><ecom-table [columns]="ncols" [rows]="sent.items()" [loading]="sent.loading()"/><ecom-pager [page]="sent.page()" [pageSize]="sent.pageSize" [total]="sent.total()" (pageChange)="sent.setPage($event)"/> }`,
})
export class AuditComponent implements OnInit {
  host = inject(Host); tab = signal<'audit' | 'sent'>('audit'); types = ['UserRegistered', 'OrderPlaced', 'OrderConfirmed', 'OrderCancelled', 'PaymentFailed', 'ShipmentUpdated', 'ReturnApproved', 'ReturnRejected', 'LowStock'];
  audit = new Paged(this.host, ({ page, pageSize }) => api.notification.getNotificationsAudit({ query: { page, pageSize } }), 15);
  sent = new Paged(this.host, ({ page, pageSize, extra }) => api.notification.getNotifications({ query: { page, pageSize, type: extra['type'] } }), 15);
  acols: Col[] = [{ key: 'createdAt', label: 'When', format: (r) => fmtDate(r.createdAt, true) }, { key: 'service', label: 'Service' }, { key: 'action', label: 'Action' }, { key: 'entityId', label: 'Entity', html: (r) => `<span class="mono small">${String(r.entityId).slice(0, 18)}</span>` }, { key: 'details', label: 'Details' }];
  ncols: Col[] = [{ key: 'createdAt', label: 'When', format: (r) => fmtDate(r.createdAt, true) }, { key: 'type', label: 'Type' }, { key: 'channel', label: 'Channel' }, { key: 'subject', label: 'Subject' }, { key: 'isRead', label: 'Read', format: (r) => (r.isRead ? '✓' : '—') }];
  ngOnInit() { void this.audit.load(); }
}

@Component({
  selector: 'ecom-status-page', standalone: true, imports: [PageHeaderComponent, TPipe],
  template: `<ecom-page-header title="System status" subtitle="Gateway health and platform facts"><button class="btn" (click)="load()">{{ 'Refresh' | t }}</button></ecom-page-header>
  <div class="grid kpi"><div class="card"><div class="muted small">{{ 'Gateway health' | t }}</div><div style="font-size:1.6rem;font-weight:800" [style.color]="health() === 'Healthy' ? 'var(--success)' : 'var(--danger)'">{{ health() || '…' }}</div></div><div class="card"><div class="muted small">{{ 'Gateway' | t }}</div><div style="font-size:1.2rem;font-weight:750">{{ info()?.name || '…' }}</div><div class="small muted">{{ info()?.engine }} · {{ info()?.routes }} {{ 'routes' | t }}</div></div><div class="card"><div class="muted small">{{ 'Catalog' | t }}</div><div style="font-size:1.2rem;font-weight:750">{{ cat()?.totalProducts }} {{ 'products' | t }}</div><div class="small muted">{{ cat()?.categories }} {{ 'categories' | t }} · {{ cat()?.brands }} {{ 'brands' | t }}</div></div></div>`,
})
export class StatusPageComponent implements OnInit {
  host = inject(Host); health = signal(''); info = signal<any>(null); cat = signal<any>(null);
  ngOnInit() { this.load(); }
  load() { fetch('/health').then((r) => r.text()).then((t) => this.health.set(t.trim())).catch(() => this.health.set('Unreachable')); api.gateway.getGatewayInfo<any>().then((i) => this.info.set(i)).catch(() => undefined); api.catalog.getCatalogStats<any>().then((c) => this.cat.set(c)).catch(() => undefined); }
}
