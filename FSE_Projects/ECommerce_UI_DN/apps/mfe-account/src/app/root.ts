import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Host, IconComponent, TPipe } from '@ecom/ui-angular';

@Component({
  selector: 'ecom-account-root', standalone: true, imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent, TPipe],
  template: `
  @if (host.user()) {
    <div class="container"><div class="admin-layout">
      <nav class="sidebar" [attr.aria-label]="'Account' | t"><h6>{{ 'Account' | t }}</h6>
        @for (l of links; track l.to) { <a [routerLink]="l.to" routerLinkActive="active"><ecom-icon [name]="l.icon" [size]="18"/>{{ l.label | t }}</a> }
        <h6>{{ 'Shopping' | t }}</h6>
        <a href="/shop/wishlist" (click)="go($event, '/shop/wishlist')"><ecom-icon name="heart" [size]="18"/>{{ 'Wishlist' | t }}</a>
        <a href="/shop/my-reviews" (click)="go($event, '/shop/my-reviews')"><ecom-icon name="star" [size]="18"/>{{ 'My reviews' | t }}</a>
        <a href="/orders" (click)="go($event, '/orders')"><ecom-icon name="receipt" [size]="18"/>{{ 'My orders' | t }}</a>
      </nav>
      <section><router-outlet /></section>
    </div></div>
  } @else { <div class="container"><router-outlet /></div> }`,
})
export class RootComponent {
  host = inject(Host);
  links = [{ to: '/profile', label: 'Profile', icon: 'user' }, { to: '/addresses', label: 'Addresses', icon: 'pin' }, { to: '/security', label: 'Password & security', icon: 'lock' }, { to: '/notifications', label: 'Notifications', icon: 'bell' }, { to: '/settings', label: 'Settings', icon: 'settings' }, { to: '/connected', label: 'Connected sign-in', icon: 'key' }];
  go(e: Event, to: string) { e.preventDefault(); this.host.navigate(to); }
}
