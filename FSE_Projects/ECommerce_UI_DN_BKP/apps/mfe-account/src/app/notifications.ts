import { Component, OnInit, inject, signal } from '@angular/core';
import { api } from '@ecom/api-contract';
import { fmtDate } from '@ecom/i18n';
import { EmptyComponent, Host, IconComponent, PageHeaderComponent, PagerComponent, TPipe } from '@ecom/ui-angular';

@Component({
  selector: 'ecom-notifications', standalone: true, imports: [EmptyComponent, IconComponent, PageHeaderComponent, PagerComponent, TPipe],
  template: `<ecom-page-header title="Notifications" subtitle="Order updates and account messages"><label class="check"><input type="checkbox" [checked]="unreadOnly()" (change)="toggle($any($event.target).checked)"/> {{ 'Unread only' | t }}</label><button class="btn" (click)="readAll()"><ecom-icon name="check" [size]="16"/>{{ 'Mark all as read' | t }}</button></ecom-page-header>
  @if (loading() && !items().length) { <div class="skeleton" style="height:120px"></div> } @else if (!items().length) { <ecom-empty icon="bell" title="You are all caught up" text="New notifications will show up here."/> } @else {
  <div class="col">@for (n of items(); track n.id) { <article class="card" [style.border-left]="n.isRead ? null : '4px solid var(--accent-ui)'"><div class="row"><ecom-icon [name]="n.channel === 'email' ? 'mail' : 'bell'" [size]="18"/><strong>{{ n.subject }}</strong>@if (!n.isRead) { <span class="badge accent">{{ 'New' | t }}</span> }<span class="spacer"></span><span class="small muted">{{ date(n.createdAt) }}</span></div><p style="margin:6px 0 0">{{ n.body }}</p><div class="small muted mt-1">{{ n.type }} · {{ n.channel }}</div></article> }</div>
  <ecom-pager [page]="page()" [pageSize]="10" [total]="total()" (pageChange)="page.set($event); load()"/> }`,
})
export class NotificationsComponent implements OnInit {
  host = inject(Host); items = signal<any[]>([]); total = signal(0); page = signal(1); loading = signal(true); unreadOnly = signal(false); date = (s: string) => fmtDate(s, true);
  ngOnInit() { this.load(); }
  toggle(v: boolean) { this.unreadOnly.set(v); this.page.set(1); this.load(); }
  load() { this.loading.set(true); api.notification.getNotificationsMine<any>({ query: { page: this.page(), pageSize: 10, unreadOnly: this.unreadOnly() || undefined } }).then((r) => { this.items.set(r.items); this.total.set(r.totalCount ?? 0); }).catch((e) => this.host.toast('error', e.message)).finally(() => this.loading.set(false)); }
  readAll() { api.notification.postNotificationsMineReadAll().then(() => { this.host.toast('success', this.host.t('All notifications marked as read')); this.host.ctx.bus.emit('counts'); this.load(); }).catch((e) => this.host.toast('error', e.message)); }
}
