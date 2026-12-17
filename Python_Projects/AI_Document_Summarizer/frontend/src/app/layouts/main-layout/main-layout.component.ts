import { BreakpointObserver } from '@angular/cdk/layout';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { map } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';

/** Application shell: toolbar + side navigation (permanent on desktop, slide-over drawer on mobile). */
@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule, MatSidenavModule, MatListModule, MatIconModule, MatButtonModule, MatMenuModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-toolbar color="primary" class="toolbar">
      @if (mobile()) { <button mat-icon-button (click)="nav.toggle()" aria-label="Menu"><mat-icon>menu</mat-icon></button> }
      <mat-icon class="logo">auto_stories</mat-icon>
      <span class="brand">AI Document Summarizer</span>
      <span class="spacer"></span>
      <button mat-button [matMenuTriggerFor]="menu"><mat-icon>account_circle</mat-icon> {{ auth.user()?.username }}</button>
      <mat-menu #menu="matMenu">
        <button mat-menu-item routerLink="/settings"><mat-icon>settings</mat-icon> Settings</button>
        <button mat-menu-item (click)="auth.logout()"><mat-icon>logout</mat-icon> Log out</button>
      </mat-menu>
    </mat-toolbar>
    <mat-sidenav-container class="container">
      <mat-sidenav #nav [mode]="mobile() ? 'over' : 'side'" [opened]="!mobile()" class="sidenav">
        <mat-nav-list (click)="mobile() && nav.close()">
          @for (item of items; track item.link) {
            <a mat-list-item [routerLink]="item.link" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: item.link === '/' }">
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon><span matListItemTitle>{{ item.label }}</span>
            </a>
          }
        </mat-nav-list>
      </mat-sidenav>
      <mat-sidenav-content class="content"><router-outlet /></mat-sidenav-content>
    </mat-sidenav-container>`,
  styles: `
    :host { display: flex; flex-direction: column; height: 100vh; }
    .toolbar { flex: 0 0 auto; z-index: 3; } .logo { margin: 0 8px 0 4px; } .spacer { flex: 1; }
    .brand { font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .container { flex: 1; } .sidenav { width: 230px; }
    .content { padding: 24px; } @media (max-width: 599px) { .content { padding: 12px; } }
    .active { background: color-mix(in srgb, var(--mat-sys-primary, #06c) 14%, transparent); }`,
})
export class MainLayoutComponent {
  protected readonly auth = inject(AuthService);
  protected readonly mobile = toSignal(inject(BreakpointObserver).observe('(max-width: 899px)').pipe(map((s) => s.matches)), { initialValue: false });
  protected readonly isMobile = computed(() => this.mobile());
  protected readonly items = [
    { link: '/', label: 'Dashboard', icon: 'dashboard' },
    { link: '/upload', label: 'Upload document', icon: 'upload_file' },
    { link: '/history', label: 'History', icon: 'history' },
    { link: '/settings', label: 'Settings', icon: 'settings' },
  ];
}
