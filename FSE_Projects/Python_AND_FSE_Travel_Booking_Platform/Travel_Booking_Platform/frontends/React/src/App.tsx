import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { MainLayout, RequireAuth, RequireStaff, SideLayout } from './components/Layout'
import { Spinner } from './components/ui'
import { useAuth } from './lib/auth'
import Home from './pages/Home'
import { ForgotPassword, Login, Register } from './pages/Auth'
import NotFound from './pages/NotFound'

const Offers = lazy(() => import('./pages/Offers'))
const TrainResults = lazy(() => import('./pages/trains/TrainResults'))
const TrainDetails = lazy(() => import('./pages/trains/TrainDetails'))
const TrainBook = lazy(() => import('./pages/trains/TrainBook'))
const BusResults = lazy(() => import('./pages/buses/BusResults'))
const BusBook = lazy(() => import('./pages/buses/BusBook'))
const FlightResults = lazy(() => import('./pages/flights/FlightResults'))
const FlightBook = lazy(() => import('./pages/flights/FlightBook'))
const HotelResults = lazy(() => import('./pages/hotels/HotelResults'))
const HotelDetails = lazy(() => import('./pages/hotels/HotelDetails'))
const HotelBook = lazy(() => import('./pages/hotels/HotelBook'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Confirmation = lazy(() => import('./pages/Confirmation'))
const Profile = lazy(() => import('./pages/account/Profile'))
const acct = <K extends string>(k: K) => lazy(() => import('./pages/account/Lists').then((m) => ({ default: (m as any)[k] })))
const bk = <K extends string>(k: K) => lazy(() => import('./pages/account/Bookings').then((m) => ({ default: (m as any)[k] })))
const adm = <K extends string>(k: K) => lazy(() => import('./pages/admin/Admin').then((m) => ({ default: (m as any)[k] })))
const Overview = acct('Overview'), Orders = acct('Orders'), Reservations = acct('Reservations'), Cancellations = acct('Cancellations'), Refunds = acct('Refunds'), Payments = acct('Payments'), Notifications = acct('Notifications'), Wishlist = acct('Wishlist')
const MyBookings = bk('MyBookings'), BookingDetail = bk('BookingDetail'), TravelHistory = bk('TravelHistory')
const Dashboard = adm('Dashboard'), AdminBookings = adm('AdminBookings'), AdminUsers = adm('AdminUsers'), AdminRefunds = adm('AdminRefunds'), AdminCoupons = adm('AdminCoupons'), Reports = adm('Reports')

function Perm({ need, children }: { need: string[]; children: React.ReactNode }) {
  const { can } = useAuth()
  return can(...need) ? <>{children}</> : <NotFound forbidden />
}

export default function App() {
  return (
    <Suspense fallback={<div className="grid min-h-[60vh] place-items-center"><Spinner className="h-8 w-8" /></div>}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} /><Route path="register" element={<Register />} /><Route path="forgot-password" element={<ForgotPassword />} />
          <Route path="offers" element={<Offers />} />
          <Route path="trains" element={<TrainResults />} /><Route path="trains/:id" element={<TrainDetails />} />
          <Route path="buses" element={<BusResults />} />
          <Route path="flights" element={<FlightResults />} />
          <Route path="hotels" element={<HotelResults />} /><Route path="hotels/:id" element={<HotelDetails />} />
          <Route element={<RequireAuth />}>
            <Route path="trains/:id/book" element={<TrainBook />} />
            <Route path="buses/:scheduleId/book" element={<BusBook />} />
            <Route path="flights/book" element={<FlightBook />} />
            <Route path="hotels/:id/book" element={<HotelBook />} />
            <Route path="checkout/:bookingId" element={<Checkout />} />
            <Route path="confirmation/:bookingId" element={<Confirmation />} />
            <Route path="account" element={<SideLayout />}>
              <Route index element={<Overview />} /><Route path="bookings" element={<MyBookings />} /><Route path="bookings/:id" element={<BookingDetail />} />
              <Route path="orders" element={<Orders />} /><Route path="reservations" element={<Reservations />} /><Route path="cancellations" element={<Cancellations />} />
              <Route path="refunds" element={<Refunds />} /><Route path="payments" element={<Payments />} /><Route path="history" element={<TravelHistory />} />
              <Route path="wishlist" element={<Wishlist />} /><Route path="notifications" element={<Notifications />} /><Route path="profile" element={<Profile />} />
            </Route>
          </Route>
          <Route path="admin" element={<RequireStaff />}>
            <Route index element={<Perm need={['admin:dashboard']}><Dashboard /></Perm>} />
            <Route path="bookings" element={<Perm need={['booking:read_all']}><AdminBookings /></Perm>} />
            <Route path="users" element={<Perm need={['user:read']}><AdminUsers /></Perm>} />
            <Route path="refunds" element={<Perm need={['refund:read_all', 'payment:read_all']}><AdminRefunds /></Perm>} />
            <Route path="coupons" element={<Perm need={['coupon:manage']}><AdminCoupons /></Perm>} />
            <Route path="reports" element={<Perm need={['report:view']}><Reports /></Perm>} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
