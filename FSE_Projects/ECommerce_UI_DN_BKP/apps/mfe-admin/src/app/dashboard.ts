import { Component, OnInit, inject, signal } from '@angular/core';
import { api } from '@ecom/api-contract';
import { barChart, chartColor, donutChart, lineChart } from '@ecom/ui-core';
import { fmtMoney, fmtNumber } from '@ecom/i18n';
import { ChartComponent, Host, PageHeaderComponent, StatComponent, StatusComponent, TPipe } from '@ecom/ui-angular';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'ecom-dashboard', standalone: true, imports: [ChartComponent, PageHeaderComponent, StatComponent, StatusComponent, TPipe, RouterLink],
  template: `<ecom-page-header title="Dashboard" subtitle="Live business overview"><button class="btn" (click)="load()">{{ 'Refresh' | t }}</button></ecom-page-header>
  @if (error()) { <div class="alert err" role="alert"><div class="grow">{{ error() }}</div><button class="btn sm" (click)="load()">{{ 'Retry' | t }}</button></div> }
  @else if (!d()) { <div class="grid kpi">@for (i of [1,2,3,4]; track i) { <div class="skeleton" style="height:96px"></div> }</div> } @else {
  <div class="grid kpi"><ecom-stat label="Revenue" [value]="m(d().sales.revenue)" icon="wallet" [hint]="d().sales.totalOrders + ' ' + ('orders' | t)"/><ecom-stat label="Average order value" [value]="m(d().sales.averageOrderValue)" icon="chart"/><ecom-stat label="Registered users" [value]="n(d().users.totalUsers)" icon="users" [hint]="'+' + d().users.newUsersLast7Days + ' ' + ('this week' | t)"/><ecom-stat label="Products" [value]="n(d().catalog.activeProducts)" icon="box" [hint]="d().catalog.categories + ' ' + ('categories' | t)"/><ecom-stat label="Pending returns" [value]="n(d().sales.pendingReturns)" icon="refund"/><ecom-stat label="Average rating" [value]="d().reviews.averageRating.toFixed(1) + ' ★'" icon="star" [hint]="d().reviews.totalReviews + ' ' + ('reviews' | t)"/></div>
  <div class="grid cols-2 mt-2"><div class="card"><h3 style="margin-top:0">{{ 'Sales – last 7 days' | t }}</h3><ecom-chart [svg]="salesChart()"/></div><div class="card"><h3 style="margin-top:0">{{ 'Orders by status' | t }}</h3><div class="row" style="justify-content:space-around"><ecom-chart [svg]="statusChart()"/><div class="legend col" style="gap:6px">@for (s of statuses(); track s.label; let i = $index) { <span><i [style.background]="c(i)"></i>{{ s.label | t }}: {{ s.value }}</span> }</div></div></div></div>
  <div class="grid cols-2 mt-2"><div class="card"><h3 style="margin-top:0">{{ 'Products per category' | t }}</h3><ecom-chart [svg]="catChart()"/></div><div class="card"><h3 style="margin-top:0">{{ 'Payments by status' | t }}</h3><table class="table"><tbody>@for (p of d().payments.byStatus; track p.status) { <tr><td><ecom-status [value]="p.status"/></td><td>{{ p.count }}</td><td class="right">{{ m(p.amount) }}</td></tr> }<tr><td colspan="2"><strong>{{ 'Total refunded' | t }}</strong></td><td class="right"><strong>{{ m(d().payments.totalRefunded) }}</strong></td></tr></tbody></table></div></div>
  <div class="grid cols-2 mt-2"><div class="card"><h3 style="margin-top:0">{{ 'Top products' | t }}</h3><table class="table"><tbody>@for (p of d().sales.topProducts; track p.productId) { <tr><td>{{ p.name }}<div class="small muted">{{ p.sku }}</div></td><td>{{ p.unitsSold }} {{ 'sold' | t }}</td><td class="right">{{ m(p.revenue) }}</td></tr> } @empty { <tr><td class="muted">{{ 'No sales yet' | t }}</td></tr> }</tbody></table></div>
  <div class="card"><div class="row"><h3 style="margin:0">{{ 'Low stock' | t }}</h3><span class="spacer"></span><a routerLink="/inventory">{{ 'Manage inventory' | t }}</a></div><table class="table"><tbody>@for (p of d().lowStock; track p.productId) { <tr><td>{{ p.name }}<div class="small muted">{{ p.sku }}</div></td><td><span class="badge" [class.err]="p.available === 0" [class.warn]="p.available > 0">{{ p.available }} / {{ p.reorderLevel }}</span></td></tr> }</tbody></table></div></div>}`,
})
export class DashboardComponent implements OnInit {
  host = inject(Host); d = signal<any>(null); error = signal(''); m = fmtMoney; n = fmtNumber; c = chartColor;
  ngOnInit() { this.load(); }
  load() { this.error.set(''); api.gateway.getAdminDashboard<any>().then((r) => this.d.set(r)).catch((e) => this.error.set(e.message)); }
  salesChart = () => { const s = this.d().sales.salesLast7Days as any[]; return lineChart(s.map((x) => String(x.day).slice(5, 10)), [{ label: this.host.t('Revenue'), values: s.map((x) => x.revenue) }], { ariaLabel: 'Sales last 7 days' }); };
  statuses = () => Object.entries(this.d().sales.ordersByStatus as Record<string, number>).map(([label, value]) => ({ label, value }));
  statusChart = () => donutChart(this.statuses(), { size: 180, ariaLabel: 'Orders by status' });
  catChart = () => { const p = this.d().catalog.productsPerCategory as any[]; return barChart(p.map((x) => x.category), [{ label: this.host.t('Products'), values: p.map((x) => x.products) }], { ariaLabel: 'Products per category' }); };
}
