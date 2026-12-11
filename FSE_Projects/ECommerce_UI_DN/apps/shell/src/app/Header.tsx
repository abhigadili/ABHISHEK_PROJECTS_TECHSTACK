import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { api } from '@ecom/api-contract';
import { initials } from '@ecom/ui-core';
import { Icon, useT } from '@ecom/ui-react';
import type { SessionUser } from '@ecom/remote-contract';
import { session } from './session';
import { bus } from './bus';
import { LangMenu, ThemeMenu, useOutside } from './ThemeMenu';

function useUser() { const [u, setU] = useState<SessionUser | null>(session.user()); useEffect(() => session.onChange(setU), []); return u; }
export { useUser };

export function Header() {
  const t = useT(); const user = useUser(); const nav = useNavigate();
  const [cart, setCart] = useState(0); const [wish, setWish] = useState(0); const [unread, setUnread] = useState(0);
  const [menu, setMenu] = useState(false); const [drawer, setDrawer] = useState(false); const ref = useOutside(() => setMenu(false));
  const staff = !!user && (user.roles.includes('Admin') || user.roles.includes('Manager'));
  const refresh = async () => {
    if (!session.user()) { setCart(0); setWish(0); setUnread(0); return; }
    api.cart.getCart().then((c: any) => setCart((c?.items || []).reduce((a: number, i: any) => a + (i.quantity || 0), 0))).catch(() => undefined);
    api.customer.getCustomersMeWishlist().then((w: any) => setWish(Array.isArray(w) ? w.length : (w?.items || []).length)).catch(() => undefined);
    api.notification.getNotificationsMine({ query: { pageSize: 1, unreadOnly: true } }).then((n: any) => setUnread(n?.total ?? n?.totalCount ?? 0)).catch(() => undefined);
  };
  useEffect(() => { void refresh(); return bus.on('counts', () => void refresh()); }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const links = [{ to: '/shop', label: 'Shop', icon: 'store' }, ...(user ? [{ to: '/orders', label: 'Orders', icon: 'receipt' }, { to: '/account', label: 'Account', icon: 'user' }] : []), ...(staff ? [{ to: '/admin', label: 'Admin', icon: 'dashboard' }] : [])];
  return <><header className="app-header"><div className="container">
    <button className="icon-btn mobile-only" aria-label={t('Menu')} onClick={() => setDrawer(true)}><Icon name="menu" /></button>
    <Link to="/shop" className="brand" aria-label="ShopSphere"><span className="logo"><Icon name="cart" size={18} /></span><span>ShopSphere</span></Link>
    <nav className="nav desktop" aria-label={t('Main')}>{links.map((l) => <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')}>{t(l.label)}</NavLink>)}</nav>
    <span className="spacer" style={{ flex: 1 }} />
    <LangMenu /><ThemeMenu />
    {user ? <>
      <Link className="icon-btn" to="/shop/wishlist" aria-label={t('Wishlist')}><Icon name="heart" />{wish > 0 && <span className="count">{wish}</span>}</Link>
      <Link className="icon-btn" to="/cart" aria-label={t('Cart')}><Icon name="cart" />{cart > 0 && <span className="count">{cart}</span>}</Link>
      <Link className="icon-btn" to="/account/notifications" aria-label={t('Notifications')}><Icon name="bell" />{unread > 0 && <span className="count">{unread}</span>}</Link>
      <div ref={ref} style={{ position: 'relative' }}>
        <button className="icon-btn" style={{ width: 'auto', gap: 8, padding: '0 4px' }} aria-label={t('Account menu')} aria-expanded={menu} onClick={() => setMenu(!menu)}><span className="avatar">{initials(user.firstName ? user.firstName + ' ' + (user.lastName || '') : user.userName)}</span></button>
        {menu && <div className="menu" role="menu"><div style={{ padding: '8px 12px' }}><strong>{user.firstName || user.userName}</strong><div className="small muted">{user.email}</div><div className="mt-1">{user.roles.map((r) => <span key={r} className="badge accent" style={{ marginRight: 4 }}>{r}</span>)}</div></div><hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '4px 0' }} />
          <Link to="/account" role="menuitem" onClick={() => setMenu(false)}><Icon name="user" size={16} />{t('My profile')}</Link><Link to="/orders" role="menuitem" onClick={() => setMenu(false)}><Icon name="receipt" size={16} />{t('My orders')}</Link>{staff && <Link to="/admin" role="menuitem" onClick={() => setMenu(false)}><Icon name="dashboard" size={16} />{t('Admin console')}</Link>}
          <button role="menuitem" onClick={async () => { setMenu(false); await session.logout(); nav('/login'); }}><Icon name="logout" size={16} />{t('Sign out')}</button></div>}
      </div></>
    : <><Link className="btn" to="/login">{t('Sign in')}</Link><Link className="btn primary desktop-only" to="/register">{t('Create account')}</Link></>}
  </div></header>
  {drawer && <><div className="overlay" onClick={() => setDrawer(false)} /><aside className="drawer left" role="dialog" aria-label={t('Menu')}><div className="row mb-2"><strong>ShopSphere</strong><span className="spacer" /><button className="btn ghost icon sm" aria-label={t('Close')} onClick={() => setDrawer(false)}><Icon name="close" /></button></div>
    <div className="sidebar" style={{ position: 'static', border: 0, padding: 0 }}>{links.map((l) => <NavLink key={l.to} to={l.to} onClick={() => setDrawer(false)}><Icon name={l.icon} size={18} />{t(l.label)}</NavLink>)}{!user && <><NavLink to="/login" onClick={() => setDrawer(false)}><Icon name="login" size={18} />{t('Sign in')}</NavLink><NavLink to="/register" onClick={() => setDrawer(false)}><Icon name="userPlus" size={18} />{t('Create account')}</NavLink></>}</div></aside></>}
  <nav className="bottom-nav mobile-only" aria-label={t('Main')}>
    <NavLink to="/shop" className={({ isActive }) => (isActive ? 'active' : '')}><Icon name="store" size={20} /><span>{t('Shop')}</span></NavLink>
    <NavLink to="/shop/wishlist" className={({ isActive }) => (isActive ? 'active' : '')}><Icon name="heart" size={20} /><span>{t('Wishlist')}</span>{wish > 0 && <i className="count">{wish}</i>}</NavLink>
    <NavLink to="/cart" className={({ isActive }) => (isActive ? 'active' : '')}><Icon name="cart" size={20} /><span>{t('Cart')}</span>{cart > 0 && <i className="count">{cart}</i>}</NavLink>
    {user ? <NavLink to="/orders" className={({ isActive }) => (isActive ? 'active' : '')}><Icon name="receipt" size={20} /><span>{t('Orders')}</span></NavLink> : null}
    <NavLink to={user ? '/account' : '/login'} className={({ isActive }) => (isActive ? 'active' : '')}><Icon name="user" size={20} /><span>{user ? t('Account') : t('Sign in')}</span></NavLink>
  </nav>
  </>;
}