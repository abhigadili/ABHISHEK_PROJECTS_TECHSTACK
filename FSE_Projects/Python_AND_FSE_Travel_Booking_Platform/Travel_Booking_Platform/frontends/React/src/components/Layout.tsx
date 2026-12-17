import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Bell, Bed, Bus, Heart, Home, LogOut, Menu, Moon, Plane, Sun, Tag, Ticket, TrainFront, User as UserIcon, X, LayoutDashboard, Wallet, Undo2, ClipboardList, Receipt, History, Clock, ShieldCheck, Users, BarChart3, Percent, FileDown, CalendarCheck } from 'lucide-react'
import { get } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useTheme } from '../lib/theme'
import { clsx } from '../lib/format'
import { Spinner } from './ui'

const cats = [
  { to: '/trains', label: 'Trains', icon: TrainFront }, { to: '/buses', label: 'Buses', icon: Bus }, { to: '/flights', label: 'Flights', icon: Plane }, { to: '/hotels', label: 'Hotels', icon: Bed },
]

export function Logo({ light }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2 font-extrabold tracking-tight" aria-label="Wayfarer home">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white shadow-md shadow-brand-600/30"><Plane className="h-5 w-5 -rotate-45" /></span>
      <span className={clsx('text-xl', light ? 'text-white' : 'text-slate-900 dark:text-white')}>Way<span className="text-sun-500">farer</span></span>
    </Link>
  )
}

function Bell_() {
  const { user } = useAuth()
  const q = useQuery({ queryKey: ['unread'], queryFn: () => get<{ unread: number }>('/notifications/unread-count'), enabled: !!user, refetchInterval: 45_000 })
  return (
    <Link to="/account/notifications" className="relative rounded-full p-2 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label={`Notifications${q.data?.unread ? `, ${q.data.unread} unread` : ''}`}>
      <Bell className="h-5 w-5" />{!!q.data?.unread && <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-sun-500 px-1 text-[10px] font-bold text-white">{q.data.unread}</span>}
    </Link>
  )
}

export function Header() {
  const { user, logout, isStaff, can } = useAuth()
  const { theme, toggle } = useTheme()
  const [open, setOpen] = useState(false)
  const nav = useNavigate()
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg dark:border-slate-800 dark:bg-slate-950/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4">
        <button className="rounded-full p-2 hover:bg-slate-100 md:hidden dark:hover:bg-slate-800" onClick={() => setOpen(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
        <Logo />
        <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Main">
          {cats.map((c) => (
            <NavLink key={c.to} to={c.to} className={({ isActive }) => clsx('flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition', isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800')}><c.icon className="h-4 w-4" />{c.label}</NavLink>
          ))}
          <NavLink to="/offers" className={({ isActive }) => clsx('flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold', isActive ? 'bg-sun-100 text-sun-600' : 'text-sun-600 hover:bg-sun-50')}><Tag className="h-4 w-4" />Offers</NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <button onClick={toggle} className="rounded-full p-2 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>{theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</button>
          {user ? (
            <>
              <Bell_ />
              {isStaff && can('admin:dashboard', 'booking:read_all', 'report:view') && <Link to="/admin" className="btn-ghost hidden !py-1.5 lg:inline-flex"><ShieldCheck className="h-4 w-4" />Admin</Link>}
              <Link to="/account" className="ml-1 flex items-center gap-2 rounded-full border border-slate-200 py-1 pl-1 pr-3 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-600 text-sm font-bold text-white">{user.full_name[0]}</span><span className="hidden max-w-28 truncate text-sm font-semibold sm:block">{user.full_name.split(' ')[0]}</span>
              </Link>
              <button onClick={async () => { await logout(); nav('/') }} className="hidden rounded-full p-2 hover:bg-slate-100 sm:block dark:hover:bg-slate-800" aria-label="Sign out"><LogOut className="h-5 w-5" /></button>
            </>
          ) : (
            <><Link to="/login" className="btn-ghost !py-2">Sign in</Link><Link to="/register" className="btn-accent hidden !py-2 sm:inline-flex">Join free</Link></>
          )}
        </div>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 overflow-y-auto bg-white p-5 shadow-2xl dark:bg-slate-900">
            <div className="mb-6 flex items-center justify-between"><Logo /><button onClick={() => setOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button></div>
            <ul className="space-y-1" onClick={() => setOpen(false)}>
              <li><Link className="flex items-center gap-3 rounded-xl px-3 py-3 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800" to="/"><Home className="h-5 w-5" />Home</Link></li>
              {cats.map((c) => <li key={c.to}><Link className="flex items-center gap-3 rounded-xl px-3 py-3 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800" to={c.to}><c.icon className="h-5 w-5 text-brand-600" />{c.label}</Link></li>)}
              <li><Link className="flex items-center gap-3 rounded-xl px-3 py-3 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800" to="/offers"><Tag className="h-5 w-5 text-sun-500" />Offers</Link></li>
              {user && <><li><Link className="flex items-center gap-3 rounded-xl px-3 py-3 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800" to="/account/bookings"><Ticket className="h-5 w-5" />My bookings</Link></li>
                {isStaff && <li><Link className="flex items-center gap-3 rounded-xl px-3 py-3 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800" to="/admin"><ShieldCheck className="h-5 w-5" />Admin</Link></li>}
                <li><button className="flex w-full items-center gap-3 rounded-xl px-3 py-3 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800" onClick={async () => { await logout(); nav('/') }}><LogOut className="h-5 w-5" />Sign out</button></li></>}
            </ul>
          </div>
        </div>
      )}
    </header>
  )
}

function BottomNav() {
  const { user } = useAuth()
  const items = [{ to: '/', label: 'Home', icon: Home }, { to: '/trains', label: 'Trains', icon: TrainFront }, { to: '/flights', label: 'Flights', icon: Plane }, { to: '/hotels', label: 'Stays', icon: Bed }, { to: user ? '/account/bookings' : '/login', label: 'Trips', icon: Ticket }]
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden dark:border-slate-800 dark:bg-slate-950/95" aria-label="Quick navigation">
      {items.map((i) => <NavLink key={i.label} to={i.to} end={i.to === '/'} className={({ isActive }) => clsx('flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold', isActive ? 'text-brand-600' : 'text-slate-500')}><i.icon className="h-5 w-5" />{i.label}</NavLink>)}
    </nav>
  )
}

function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white py-10 pb-24 text-sm text-slate-500 md:pb-10 dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 md:flex-row md:items-center md:justify-between">
        <Logo />
        <p className="max-w-xl">Wayfarer is a demonstration platform. Trains, buses, flights and hotels shown here use <strong>simulated inventory</strong>; payments run through a <strong>simulated gateway</strong> and no real money moves.</p>
      </div>
    </footer>
  )
}

export function MainLayout() {
  const { pathname } = useLocation()
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[70] focus:rounded-lg focus:bg-white focus:p-3">Skip to content</a>
      <Header />
      <main id="main" key={pathname.split('/')[1]} className="flex-1"><Outlet /></main>
      <Footer /><BottomNav />
    </div>
  )
}

const accountLinks = [
  { to: '/account', label: 'Overview', icon: LayoutDashboard, end: true }, { to: '/account/bookings', label: 'My bookings', icon: Ticket }, { to: '/account/orders', label: 'Orders', icon: Receipt },
  { to: '/account/reservations', label: 'Reservations', icon: Clock }, { to: '/account/cancellations', label: 'Cancellations', icon: ClipboardList }, { to: '/account/refunds', label: 'Refunds', icon: Undo2 },
  { to: '/account/payments', label: 'Payments', icon: Wallet }, { to: '/account/history', label: 'Travel history', icon: History }, { to: '/account/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/account/notifications', label: 'Notifications', icon: Bell }, { to: '/account/profile', label: 'Profile', icon: UserIcon },
]
const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: BarChart3, end: true, perm: ['admin:dashboard'] }, { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck, perm: ['booking:read_all'] },
  { to: '/admin/users', label: 'Users & roles', icon: Users, perm: ['user:read'] }, { to: '/admin/refunds', label: 'Refunds & payments', icon: Undo2, perm: ['refund:read_all', 'payment:read_all'] },
  { to: '/admin/coupons', label: 'Coupons & offers', icon: Percent, perm: ['coupon:manage'] }, { to: '/admin/reports', label: 'Reports', icon: FileDown, perm: ['report:view'] },
]

export function SideLayout({ admin }: { admin?: boolean }) {
  const { can } = useAuth()
  const links = admin ? adminLinks.filter((l) => can(...l.perm)) : accountLinks
  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[15rem_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="mb-2 hidden px-3 text-xs font-bold uppercase tracking-wider text-slate-400 lg:block">{admin ? 'Back office' : 'My Wayfarer'}</p>
        <nav className="scroll-thin flex gap-1 overflow-x-auto lg:flex-col" aria-label={admin ? 'Admin' : 'Account'}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={'end' in l ? l.end : false} className={({ isActive }) => clsx('flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition', isActive ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20' : 'text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-900')}><l.icon className="h-4 w-4" />{l.label}</NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0"><Outlet /></div>
    </div>
  )
}

export function RequireAuth({ children }: { children?: React.ReactNode }) {
  const { user, loading } = useAuth()
  const loc = useLocation()
  const nav = useNavigate()
  if (loading) return <div className="grid min-h-[50vh] place-items-center"><Spinner className="h-8 w-8" /></div>
  if (!user) { setTimeout(() => nav('/login', { state: { from: loc.pathname + loc.search }, replace: true }), 0); return null }
  return <>{children ?? <Outlet />}</>
}

export function RequireStaff() {
  const { user, loading, isStaff } = useAuth()
  if (loading) return <div className="grid min-h-[50vh] place-items-center"><Spinner className="h-8 w-8" /></div>
  if (!user || !isStaff) return <div className="mx-auto max-w-lg px-4 py-20 text-center"><ShieldCheck className="mx-auto h-12 w-12 text-slate-400" /><h1 className="mt-4 text-2xl font-bold">Staff area</h1><p className="mt-2 text-slate-500">Your account does not have access to the back office.</p><Link to="/" className="btn-primary mt-6">Back to home</Link></div>
  return <SideLayout admin />
}
