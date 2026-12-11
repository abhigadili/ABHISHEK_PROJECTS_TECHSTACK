import type { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard';
import { UsersComponent } from './users';
import { ProductsComponent } from './products';
import { TaxonomyComponent } from './taxonomy';
import { InventoryComponent } from './inventory';
import { CouponsComponent } from './coupons';
import { OrdersComponent, ReturnsComponent, ShipmentsComponent } from './sales';
import { AuditComponent, CustomersComponent, ReviewsAdminComponent, StatusPageComponent } from './people';
import { ExplorerComponent } from './explorer/explorer';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardComponent }, { path: 'status', component: StatusPageComponent },
  { path: 'users', component: UsersComponent }, { path: 'customers', component: CustomersComponent },
  { path: 'products', component: ProductsComponent }, { path: 'taxonomy', component: TaxonomyComponent }, { path: 'inventory', component: InventoryComponent }, { path: 'coupons', component: CouponsComponent }, { path: 'reviews', component: ReviewsAdminComponent },
  { path: 'orders', component: OrdersComponent }, { path: 'shipments', component: ShipmentsComponent }, { path: 'returns', component: ReturnsComponent },
  { path: 'audit', component: AuditComponent }, { path: 'explorer', component: ExplorerComponent },
  { path: '**', redirectTo: 'dashboard' },
];
