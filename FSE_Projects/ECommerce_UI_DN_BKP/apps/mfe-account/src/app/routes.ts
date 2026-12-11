import type { Routes } from '@angular/router';
import { ProfileComponent } from './profile';
import { AddressesComponent } from './addresses';
import { SecurityComponent, ForgotComponent, ResetComponent } from './security';
import { NotificationsComponent } from './notifications';
import { SettingsComponent } from './settings';
import { ConnectedComponent } from './connected';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'profile' },
  { path: 'profile', component: ProfileComponent },
  { path: 'addresses', component: AddressesComponent },
  { path: 'security', component: SecurityComponent },
  { path: 'notifications', component: NotificationsComponent },
  { path: 'settings', component: SettingsComponent },
  { path: 'connected', component: ConnectedComponent },
  { path: 'forgot-password', component: ForgotComponent },
  { path: 'reset-password', component: ResetComponent },
  { path: '**', redirectTo: 'profile' },
];
