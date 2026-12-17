import { Router } from '@angular/router';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { forkJoin, of, catchError } from 'rxjs';
import { Api } from '../../core/api';
import { Auth } from '../../core/auth';
import { Col, Grid, InrPipe, PageHeader, StatusChip, DtPipe, Empty, Countdown } from '../../shared/ui';
import { TitlePipe } from '../../shared/ui';

@Component({
  imports: [RouterLink, MatButtonModule, MatIconModule, Grid, PageHeader, Empty, StatusChip, Countdown],
  template: `
  <div class="page">
    <app-page-header title="Dashboard" icon="space_dashboard" [subtitle]="'Welcome back, ' + (auth.user()?.full_name || '')">
      @if (auth.can('admin:dashboard')) { <a mat-stroked-button routerLink="/admin/dashboard"><mat-icon>monitoring</mat-icon>Admin dashboard</a> }
    </app-page-header>

    <div class="grid-kpi">
      <div class="kpi"><div class="label">Upcoming trips</div><div class="value">{{ upcoming().total ?? 0 }}</div></div>
      <div class="kpi warn"><div class="label">Active holds</div><div class="value">{{ holds().length }}</div></div>
      <div class="kpi warn"><div class="label">Refunds in progress</div><div class="value">{{ refundsOpen() }}</div></div>
      <div class="kpi good"><div class="label">Total bookings</div><div class="value">{{ all().total ?? 0 }}</div></div>
    </div>

    <div class="tiles">
      @for (t of tiles; track t.link) { <a class="tile" [routerLink]="t.link"><mat-icon>{{ t.icon }}</mat-icon><div><b>{{ t.label }}</b><span class="muted small">{{ t.sub }}</span></div></a> }
    </div>

    @if (holds().length) {
      <div class="card"><div class="card-title"><mat-icon>timer</mat-icon>Seats and rooms on hold</div>
        @for (h of holds(); track h.id) { <div class="hold"><app-status [value]="h.category" /><span>{{ h.quote?.meta?.train || h.quote?.meta?.hotel || h.quote?.meta?.flight || h.quote?.meta?.bus || 'Reservation #' + h.id }}</span><span class="spacer"></span><app-countdown [seconds]="h.seconds_left" /><a mat-button routerLink="/reservations">Manage</a></div> }
      </div>
    }

    <div class="row">
      <div class="grow" style="flex-basis:520px"><div class="card"><div class="card-title"><mat-icon>confirmation_number</mat-icon>Upcoming bookings <span class="spacer"></span><a routerLink="/bookings">View all</a></div>
        <app-grid [columns]="cols" [rows]="upcoming().items ?? []" [loading]="loading()" rowClickable emptyText="No upcoming bookings. Start with a search above." (rowClick)="open($event)" /></div></div>
      <div class="grow" style="flex-basis:320px">
        <div class="card"><div class="card-title"><mat-icon>sell</mat-icon>Current offers</div>
          @for (o of offers(); track o.id) { <div class="offer" [style.border-left-color]="o.banner_color"><b>{{ o.title }}</b><div class="small muted">{{ o.subtitle }}</div>@if (o.coupon_code) { <span class="tag">{{ o.coupon_code }}</span> }</div> } @empty { <app-empty text="No active offers" icon="sell" /> }
        </div>
        <div class="card"><div class="card-title"><mat-icon>history</mat-icon>Recent searches</div>
          @for (s of history(); track s.id) { <div class="small hist"><app-status [value]="s.category" /> {{ s.label }}</div> } @empty { <div class="muted small">No searches yet.</div> }
        </div>
      </div>
    </div>
  </div>`,
  styles: `.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-bottom:14px}.tile{display:flex;gap:12px;align-items:center;background:#fff;border:1px solid var(--portal-border);border-radius:6px;padding:14px;color:inherit;text-decoration:none}.tile:hover{border-color:var(--portal-accent);box-shadow:0 2px 8px #1d4ed81a;text-decoration:none}.tile mat-icon{font-size:30px;width:30px;height:30px;color:var(--portal-accent)}.tile div{display:flex;flex-direction:column}.hold{display:flex;gap:10px;align-items:center;padding:5px 0;border-bottom:1px solid #eef2f7}.offer{border-left:4px solid #0ea5e9;background:#f8fafc;padding:6px 10px;margin-bottom:8px;border-radius:3px}.hist{padding:3px 0}`,
})
export class Dashboard {
  auth = inject(Auth);
  private api = inject(Api);
  private router = inject(Router);
  loading = signal(true);
  upcoming = signal<any>({ items: [], total: 0 });
  all = signal<any>({ total: 0 });
  holds = signal<any[]>([]);
  offers = signal<any[]>([]);
  history = signal<any[]>([]);
  refundsOpen = signal(0);
  tiles = [
    { label: 'Book a train', sub: 'Class, quota, berth', icon: 'train', link: '/trains' }, { label: 'Book a bus', sub: 'Seat layout, boarding points', icon: 'directions_bus', link: '/buses' },
    { label: 'Book a flight', sub: 'One-way or round trip', icon: 'flight', link: '/flights' }, { label: 'Book a hotel', sub: 'Rooms, dates, guests', icon: 'hotel', link: '/hotels' },
  ];
  cols: Col[] = [{ key: 'booking_ref', label: 'Reference', cls: 'mono' }, { key: 'category', label: 'Type' }, { key: 'summary', label: 'Trip' }, { key: 'travel_start', label: 'Travel date', type: 'date' }, { key: 'status', label: 'Status', type: 'chip' }, { key: 'total_amount', label: 'Amount', type: 'money' }];
  constructor() {
    const safe = <T>(o: any, d: T) => o.pipe(catchError(() => of(d)));
    forkJoin({
      upcoming: safe(this.api.get('/bookings', { scope: 'upcoming', page_size: 6 }), { items: [], total: 0 }), all: safe(this.api.get('/bookings', { page_size: 1 }), { total: 0 }),
      holds: safe(this.api.get('/reservations', { active_only: true }), []), offers: safe(this.api.get('/offers'), []), history: safe(this.api.get('/users/me/search-history', { limit: 6 }), []),
      refunds: safe(this.api.get('/refunds', { page_size: 100 }), { items: [] }),
    }).subscribe((r: any) => {
      this.upcoming.set(r.upcoming); this.all.set(r.all); this.holds.set(r.holds); this.offers.set(r.offers.slice(0, 4)); this.history.set(r.history);
      this.refundsOpen.set(r.refunds.items.filter((x: any) => ['INITIATED', 'PROCESSING', 'FAILED'].includes(x.status)).length); this.loading.set(false);
    });
  }
  open(r: any): void { this.router.navigate(['/bookings', r.id]); }
}
