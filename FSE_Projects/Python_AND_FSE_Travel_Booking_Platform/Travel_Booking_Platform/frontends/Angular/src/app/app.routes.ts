import { Routes } from '@angular/router';
import { authGuard, guestGuard, permGuard } from './core/guards';

const staff = (perms: string[]) => ({ canActivate: [permGuard], data: { perms } });

export const routes: Routes = [
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./features/auth/auth-pages').then((m) => m.Login) },
  { path: 'register', canActivate: [guestGuard], loadComponent: () => import('./features/auth/auth-pages').then((m) => m.Register) },
  { path: 'forgot-password', loadComponent: () => import('./features/auth/auth-pages').then((m) => m.Forgot) },
  { path: 'reset-password', loadComponent: () => import('./features/auth/auth-pages').then((m) => m.Reset) },
  { path: 'verify-email', loadComponent: () => import('./features/auth/auth-pages').then((m) => m.VerifyEmail) },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', data: { crumb: 'Dashboard' }, loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard) },

      { path: 'trains', data: { crumb: 'Trains' }, children: [
        { path: '', loadComponent: () => import('./features/trains/trains').then((m) => m.TrainSearch) },
        { path: 'results', data: { crumb: 'Results' }, loadComponent: () => import('./features/trains/trains').then((m) => m.TrainResults) },
        { path: 'book', data: { crumb: 'Book' }, loadComponent: () => import('./features/trains/trains').then((m) => m.TrainBooking) },
        { path: ':id', data: { crumb: 'Train details' }, loadComponent: () => import('./features/trains/trains').then((m) => m.TrainDetail) },
      ] },
      { path: 'buses', data: { crumb: 'Buses' }, children: [
        { path: '', loadComponent: () => import('./features/buses/buses').then((m) => m.BusSearch) },
        { path: 'results', data: { crumb: 'Results' }, loadComponent: () => import('./features/buses/buses').then((m) => m.BusResults) },
        { path: 'book', data: { crumb: 'Seats & passengers' }, loadComponent: () => import('./features/buses/buses').then((m) => m.BusBooking) },
      ] },
      { path: 'flights', data: { crumb: 'Flights' }, children: [
        { path: '', loadComponent: () => import('./features/flights/flights').then((m) => m.FlightSearch) },
        { path: 'results', data: { crumb: 'Results' }, loadComponent: () => import('./features/flights/flights').then((m) => m.FlightResults) },
        { path: 'book', data: { crumb: 'Book' }, loadComponent: () => import('./features/flights/flights').then((m) => m.FlightBooking) },
      ] },
      { path: 'hotels', data: { crumb: 'Hotels' }, children: [
        { path: '', loadComponent: () => import('./features/hotels/hotels').then((m) => m.HotelSearch) },
        { path: 'results', data: { crumb: 'Results' }, loadComponent: () => import('./features/hotels/hotels').then((m) => m.HotelResults) },
        { path: 'book', data: { crumb: 'Guests' }, loadComponent: () => import('./features/hotels/hotels').then((m) => m.HotelBooking) },
        { path: ':id', data: { crumb: 'Hotel details' }, loadComponent: () => import('./features/hotels/hotels').then((m) => m.HotelDetail) },
      ] },

      { path: 'checkout', data: { crumb: 'Checkout' }, loadComponent: () => import('./features/checkout/checkout').then((m) => m.Checkout) },
      { path: 'confirmation/:orderId', data: { crumb: 'Confirmation' }, loadComponent: () => import('./features/checkout/checkout').then((m) => m.Confirmation) },

      { path: 'bookings', data: { crumb: 'My bookings' }, children: [
        { path: '', loadComponent: () => import('./features/my/bookings').then((m) => m.Bookings) },
        { path: ':id', data: { crumb: 'Booking details' }, loadComponent: () => import('./features/my/bookings').then((m) => m.BookingDetail) },
        { path: ':id/cancel', data: { crumb: 'Cancel' }, loadComponent: () => import('./features/my/bookings').then((m) => m.CancelBooking) },
      ] },
      { path: 'history', data: { crumb: 'Travel history' }, loadComponent: () => import('./features/my/bookings').then((m) => m.TravelHistory) },
      { path: 'orders', data: { crumb: 'Orders' }, children: [
        { path: '', loadComponent: () => import('./features/my/lists').then((m) => m.Orders) },
        { path: ':id', data: { crumb: 'Order details' }, loadComponent: () => import('./features/my/lists').then((m) => m.OrderDetail) },
      ] },
      { path: 'reservations', data: { crumb: 'Reservations' }, loadComponent: () => import('./features/my/lists').then((m) => m.Reservations) },
      { path: 'cancellations', data: { crumb: 'Cancellations' }, loadComponent: () => import('./features/my/lists').then((m) => m.Cancellations) },
      { path: 'refunds', data: { crumb: 'Refunds' }, loadComponent: () => import('./features/my/lists').then((m) => m.Refunds) },
      { path: 'payments', data: { crumb: 'Payments' }, loadComponent: () => import('./features/my/lists').then((m) => m.Payments) },

      { path: 'offers', data: { crumb: 'Offers & coupons' }, loadComponent: () => import('./features/account/account').then((m) => m.Offers) },
      { path: 'wishlist', data: { crumb: 'Wishlist' }, loadComponent: () => import('./features/account/account').then((m) => m.Wishlist) },
      { path: 'notifications', data: { crumb: 'Notifications' }, loadComponent: () => import('./features/account/account').then((m) => m.Notifications) },
      { path: 'reviews', data: { crumb: 'My reviews' }, loadComponent: () => import('./features/account/account').then((m) => m.Reviews) },
      { path: 'profile', data: { crumb: 'Profile' }, loadComponent: () => import('./features/account/account').then((m) => m.Profile) },

      { path: 'admin', data: { crumb: 'Administration' }, children: [
        { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
        { path: 'dashboard', data: { crumb: 'Admin dashboard', perms: ['admin:dashboard'] }, canActivate: [permGuard], loadComponent: () => import('./features/admin/admin').then((m) => m.AdminDashboard) },
        { path: 'users', data: { crumb: 'Users & roles', perms: ['user:read'] }, canActivate: [permGuard], loadComponent: () => import('./features/admin/admin').then((m) => m.AdminUsers) },
        { path: 'bookings', data: { crumb: 'All bookings', perms: ['booking:read_all'] }, canActivate: [permGuard], loadComponent: () => import('./features/admin/admin').then((m) => m.AdminBookings) },
        { path: 'payments', data: { crumb: 'All payments', perms: ['payment:read_all'] }, canActivate: [permGuard], loadComponent: () => import('./features/admin/admin').then((m) => m.AdminPayments) },
        { path: 'refunds', data: { crumb: 'All refunds', perms: ['refund:read_all'] }, canActivate: [permGuard], loadComponent: () => import('./features/admin/admin').then((m) => m.AdminRefunds) },
        { path: 'coupons', data: { crumb: 'Coupons & offers', perms: ['coupon:manage'] }, canActivate: [permGuard], loadComponent: () => import('./features/admin/admin').then((m) => m.AdminCoupons) },
        { path: 'settings', data: { crumb: 'Pricing settings', perms: ['pricing:manage'] }, canActivate: [permGuard], loadComponent: () => import('./features/admin/admin').then((m) => m.AdminSettings) },
        { path: 'audit', data: { crumb: 'Audit log', perms: ['audit:view'] }, canActivate: [permGuard], loadComponent: () => import('./features/admin/admin').then((m) => m.AdminAudit) },
        { path: 'reports', data: { crumb: 'Reports', perms: ['report:view'] }, canActivate: [permGuard], loadComponent: () => import('./features/admin/admin').then((m) => m.AdminReports) },
        { path: 'catalog', data: { crumb: 'Catalogue controls', perms: ['catalog:trains', 'catalog:transport', 'catalog:hotels_all', 'catalog:hotels_own', 'pricing:manage', 'inventory:manage'] }, canActivate: [permGuard], loadComponent: () => import('./features/admin/admin').then((m) => m.AdminCatalog) },
      ] },
      { path: 'forbidden', loadComponent: () => import('./features/auth/auth-pages').then((m) => m.Forbidden) },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
