import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Host, IconComponent, TPipe } from '@ecom/ui-angular';

@Component({
  selector: 'ecom-admin-root', standalone: true, imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent, TPipe],
  template: `<div class="container"><div class="admin-layout">
    <nav class="sidebar" [attr.aria-label]="'Admin' | t">
      @for (g of groups; track g.h) { <h6>{{ g.h | t }}</h6>@for (l of g.links; track l.to) { @if (!l.admin || host.hasRole('Admin')) { <a [routerLink]="l.to" routerLinkActive="active"><ecom-icon [name]="l.icon" [size]="18"/>{{ l.label | t }}</a> } } }
    </nav><section><router-outlet /></section></div></div>`,
})
export class RootComponent {
  host = inject(Host);
  groups = [
    { h: 'Overview', links: [{ to: '/dashboard', label: 'Dashboard', icon: 'dashboard' }, { to: '/status', label: 'System status', icon: 'activity' }] },
    { h: 'Catalog', links: [{ to: '/products', label: 'Products', icon: 'box' }, { to: '/taxonomy', label: 'Categories & brands', icon: 'tag' }, { to: '/inventory', label: 'Inventory', icon: 'layers' }, { to: '/coupons', label: 'Coupons', icon: 'percent' }, { to: '/reviews', label: 'Review moderation', icon: 'star' }] },
    { h: 'Sales', links: [{ to: '/orders', label: 'Orders & payments', icon: 'receipt' }, { to: '/shipments', label: 'Shipments', icon: 'truck' }, { to: '/returns', label: 'Returns & refunds', icon: 'refund' }] },
    { h: 'People', links: [{ to: '/users', label: 'Registered users', icon: 'users', admin: true }, { to: '/customers', label: 'Customers', icon: 'user' }] },
    { h: 'Operations', links: [{ to: '/audit', label: 'Audit & notifications', icon: 'list' }, { to: '/explorer', label: 'API Explorer', icon: 'terminal' }] },
  ];
}
