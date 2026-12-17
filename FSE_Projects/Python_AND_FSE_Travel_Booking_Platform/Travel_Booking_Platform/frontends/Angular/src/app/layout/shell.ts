import { BreakpointObserver } from '@angular/cdk/layout';
import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { Api } from '../core/api';
import { Auth } from '../core/auth';
import { DtPipe } from '../shared/ui';

interface NavItem { label: string; icon: string; link: string; perms?: string[]; query?: Record<string, string>; }
interface NavGroup { title: string; items: NavItem[]; staff?: boolean; }

const NAV: NavGroup[] = [
  { title: 'Overview', items: [{ label: 'Dashboard', icon: 'space_dashboard', link: '/dashboard' }] },
  { title: 'Book travel', items: [
    { label: 'Trains', icon: 'train', link: '/trains' }, { label: 'Buses', icon: 'directions_bus', link: '/buses' },
    { label: 'Flights', icon: 'flight', link: '/flights' }, { label: 'Hotels', icon: 'hotel', link: '/hotels' } ] },
  { title: 'My travel', items: [
    { label: 'Bookings', icon: 'confirmation_number', link: '/bookings' }, { label: 'Travel history', icon: 'history', link: '/history' },
    { label: 'Reservations', icon: 'timer', link: '/reservations' }, { label: 'Orders', icon: 'receipt_long', link: '/orders' },
    { label: 'Cancellations', icon: 'event_busy', link: '/cancellations' }, { label: 'Refunds', icon: 'currency_rupee', link: '/refunds' },
    { label: 'Payments', icon: 'payments', link: '/payments' } ] },
  { title: 'Account', items: [
    { label: 'Offers & coupons', icon: 'sell', link: '/offers' }, { label: 'Wishlist', icon: 'favorite', link: '/wishlist' },
    { label: 'Notifications', icon: 'notifications', link: '/notifications' }, { label: 'My reviews', icon: 'rate_review', link: '/reviews' },
    { label: 'Profile', icon: 'account_circle', link: '/profile' } ] },
  { title: 'Administration', staff: true, items: [
    { label: 'Admin dashboard', icon: 'monitoring', link: '/admin/dashboard', perms: ['admin:dashboard'] },
    { label: 'All bookings', icon: 'fact_check', link: '/admin/bookings', perms: ['booking:read_all'] },
    { label: 'Users & roles', icon: 'group', link: '/admin/users', perms: ['user:read'] },
    { label: 'All payments', icon: 'account_balance', link: '/admin/payments', perms: ['payment:read_all'] },
    { label: 'All refunds', icon: 'undo', link: '/admin/refunds', perms: ['refund:read_all'] },
    { label: 'Coupons & offers', icon: 'local_offer', link: '/admin/coupons', perms: ['coupon:manage'] },
    { label: 'Pricing settings', icon: 'tune', link: '/admin/settings', perms: ['pricing:manage'] },
    { label: 'Catalogue', icon: 'inventory_2', link: '/admin/catalog', perms: ['catalog:trains', 'catalog:transport', 'catalog:hotels_all', 'catalog:hotels_own', 'pricing:manage', 'inventory:manage'] },
    { label: 'Reports', icon: 'assessment', link: '/admin/reports', perms: ['report:view'] },
    { label: 'Audit log', icon: 'policy', link: '/admin/audit', perms: ['audit:view'] } ] },
];

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, FormsModule, MatSidenavModule, MatToolbarModule, MatIconModule, MatButtonModule, MatMenuModule, MatBadgeModule, MatTooltipModule, MatDividerModule, DtPipe],
  template: `
  <mat-sidenav-container class="shell">
    <mat-sidenav [mode]="narrow() ? 'over' : 'side'" [opened]="narrow() ? open() : true" (closedStart)="open.set(false)" [class.mini]="mini() && !narrow()" class="nav">
      <div class="brand"><mat-icon>travel_explore</mat-icon>@if (!mini() || narrow()) {<span>TravelDesk <small>Portal</small></span>}</div>
      <nav>
        @for (g of groups(); track g.title) {
          @if (!mini() || narrow()) { <div class="group">{{ g.title }}</div> } @else { <div class="sep"></div> }
          @for (i of g.items; track i.link) {
            <a class="item" [routerLink]="i.link" routerLinkActive="active" [matTooltip]="mini() && !narrow() ? i.label : ''" matTooltipPosition="right" (click)="narrow() && open.set(false)">
              <mat-icon>{{ i.icon }}</mat-icon>@if (!mini() || narrow()) {<span>{{ i.label }}</span>}
              @if (i.link === '/notifications' && unread() > 0 && (!mini() || narrow())) { <b class="pill">{{ unread() }}</b> }
            </a>
          }
        }
      </nav>
      @if (!narrow()) { <button class="collapse" (click)="mini.set(!mini())" [matTooltip]="mini() ? 'Expand menu' : 'Collapse menu'"><mat-icon>{{ mini() ? 'chevron_right' : 'chevron_left' }}</mat-icon>@if (!mini()) {<span>Collapse</span>}</button> }
    </mat-sidenav>

    <mat-sidenav-content>
      <mat-toolbar class="top">
        @if (narrow()) { <button mat-icon-button (click)="open.set(!open())" aria-label="Menu"><mat-icon>menu</mat-icon></button> }
        <form class="search" (ngSubmit)="search()"><mat-icon>search</mat-icon><input name="q" [(ngModel)]="q" placeholder="Search bookings by reference or route…" aria-label="Global search"></form>
        <span class="spacer"></span>
        <button mat-icon-button [matMenuTriggerFor]="bell" (menuOpened)="loadLatest()" aria-label="Notifications"><mat-icon [matBadge]="unread() || null" matBadgeSize="small" matBadgeColor="warn">notifications</mat-icon></button>
        <mat-menu #bell="matMenu" class="bell-menu">
          <div class="bell-head" (click)="$event.stopPropagation()">Notifications</div>
          @for (n of latest(); track n.id) { <button mat-menu-item (click)="go('/notifications')"><span class="bn"><b [class.unread]="!n.is_read">{{ n.title }}</b><small class="muted">{{ n.created_at | dt }}</small></span></button> }
          @empty { <div class="bell-empty">No notifications</div> }
          <mat-divider /><button mat-menu-item (click)="go('/notifications')">View all</button>
        </mat-menu>
        <button class="user" [matMenuTriggerFor]="um">
          @if (auth.picture()) { <img [src]="auth.picture()" alt="" /> } @else { <span class="avatar">{{ initials() }}</span> }
          <span class="uname"><b>{{ auth.user()?.full_name }}</b><small>{{ roles() }}</small></span><mat-icon>arrow_drop_down</mat-icon>
        </button>
        <mat-menu #um="matMenu">
          <button mat-menu-item (click)="go('/profile')"><mat-icon>account_circle</mat-icon>Profile</button>
          <button mat-menu-item (click)="go('/bookings')"><mat-icon>confirmation_number</mat-icon>My bookings</button>
          <mat-divider /><button mat-menu-item (click)="auth.logout()"><mat-icon>logout</mat-icon>Sign out</button>
        </mat-menu>
      </mat-toolbar>
      <div class="crumbs">
        <a routerLink="/dashboard"><mat-icon>home</mat-icon></a>
        @for (c of crumbs(); track $index) { <mat-icon class="sepi">chevron_right</mat-icon><span [class.last]="$last">{{ c }}</span> }
      </div>
      <router-outlet />
    </mat-sidenav-content>
  </mat-sidenav-container>`,
  styles: `
    .shell{height:100vh}
    .nav{background:var(--portal-nav);color:#cbd5e6;width:244px;border-right:0;transition:width .15s;display:flex;flex-direction:column}
    .nav.mini{width:60px}
    .brand{display:flex;align-items:center;gap:10px;height:52px;padding:0 16px;color:#fff;font-weight:700;font-size:16px;border-bottom:1px solid #22345a;flex:none}
    .brand small{font-weight:400;color:#8fa6cf;font-size:11px;letter-spacing:.08em;text-transform:uppercase}.brand mat-icon{color:#60a5fa}
    nav{flex:1;overflow-y:auto;padding-bottom:8px}
    .group{padding:14px 18px 4px;font-size:10.5px;text-transform:uppercase;letter-spacing:.1em;color:#6f86b0}
    .sep{height:1px;background:#22345a;margin:8px 10px}
    .item{display:flex;align-items:center;gap:12px;padding:7px 18px;color:#cbd5e6;text-decoration:none;font-size:13px;border-left:3px solid transparent}
    .item:hover{background:var(--portal-nav-hover);text-decoration:none}.item.active{background:#1d3566;color:#fff;border-left-color:#60a5fa}
    .item mat-icon{font-size:19px;width:19px;height:19px}.pill{margin-left:auto;background:#ef4444;color:#fff;border-radius:9px;font-size:10px;padding:1px 6px}
    .mini .item{padding:9px 18px}
    .collapse{flex:none;background:transparent;border:0;border-top:1px solid #22345a;color:#8fa6cf;display:flex;gap:8px;align-items:center;padding:10px 16px;cursor:pointer;font-size:12px}
    .top{background:#fff;border-bottom:1px solid var(--portal-border);height:52px;gap:6px;padding:0 14px;position:sticky;top:0;z-index:5}
    .search{display:flex;align-items:center;gap:6px;background:#f1f5fa;border:1px solid var(--portal-border);border-radius:5px;padding:0 10px;height:32px;width:min(440px,45vw)}
    .search input{border:0;background:transparent;outline:0;flex:1;font-size:13px}.search mat-icon{font-size:18px;width:18px;height:18px;color:#64748b}
    .user{display:flex;align-items:center;gap:8px;background:transparent;border:0;cursor:pointer;padding:4px 6px;border-radius:5px}.user:hover{background:#f1f5fa}
    .avatar{width:28px;height:28px;border-radius:50%;background:#1d4ed8;color:#fff;display:grid;place-items:center;font-size:11px;font-weight:700}.user img{width:28px;height:28px;border-radius:50%;object-fit:cover}
    .uname{display:flex;flex-direction:column;text-align:left;line-height:1.15;font-size:12px}.uname small{color:#64748b;font-size:10.5px}
    .crumbs{display:flex;align-items:center;gap:2px;padding:8px 20px 0;font-size:12px;color:#64748b;max-width:1480px;margin:0 auto}
    .crumbs mat-icon{font-size:16px;width:16px;height:16px}.crumbs .last{color:#0f1b33;font-weight:600}.sepi{opacity:.6}
    .bell-head{padding:8px 16px;font-weight:600;border-bottom:1px solid #e2e8f0;min-width:300px}.bell-empty{padding:14px 16px;color:#64748b}
    .bn{display:flex;flex-direction:column;line-height:1.3}.unread{color:#1d4ed8}
    @media (max-width:720px){.uname{display:none}}`,
})
export class Shell implements OnDestroy {
  auth = inject(Auth);
  private api = inject(Api);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private bp = inject(BreakpointObserver);
  narrow = toSignal(this.bp.observe('(max-width: 900px)').pipe(map((s) => s.matches)), { initialValue: false });
  open = signal(false);
  mini = signal(false);
  q = '';
  unread = signal(0);
  latest = signal<any[]>([]);
  private timer = setInterval(() => this.poll(), 45000);

  groups = computed(() => NAV.map((g) => ({ ...g, items: g.items.filter((i) => !i.perms || this.auth.can(...i.perms)) })).filter((g) => g.items.length));
  roles = computed(() => (this.auth.user()?.['roles'] ?? []).map((r: string) => r.replace('_', ' ').toLowerCase()).join(', '));
  initials = computed(() => (this.auth.user()?.['full_name'] ?? '?').split(' ').map((w: string) => w[0]).slice(0, 2).join('').toUpperCase());

  crumbs = toSignal(this.router.events.pipe(filter((e) => e instanceof NavigationEnd), startWith(null), map(() => {
    const out: string[] = []; let r: ActivatedRoute | null = this.route;
    while (r) { const c = r.snapshot?.data?.['crumb']; if (c && out[out.length - 1] !== c) out.push(c); r = r.firstChild; }
    this.poll();
    return out;
  })), { initialValue: [] as string[] });

  constructor() { this.poll(); }
  ngOnDestroy(): void { clearInterval(this.timer); }
  poll(): void { if (this.auth.loggedIn()) this.api.get('/notifications/unread-count').subscribe({ next: (r) => this.unread.set(r.unread), error: () => {} }); }
  loadLatest(): void { this.api.get('/notifications', { page_size: 5 }).subscribe((p) => this.latest.set(p.items)); }
  go(link: string): void { this.router.navigateByUrl(link); }
  search(): void { const v = this.q.trim(); if (v) this.router.navigate(['/bookings'], { queryParams: { q: v } }); }
}
