import { useEffect, useState, type ReactNode } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Icon, useT } from '@ecom/ui-react';
import { configureLogger } from '@ecom/logger';
import { Header, useUser } from './Header';
import { Login, Register } from './Auth';
import { NextFrame } from './nextframe';
import { RemoteHost } from './remotes';

function Guard({ children, staff }: { children: ReactNode; staff?: boolean }) {
  const user = useUser(); const loc = useLocation(); const t = useT();
  if (!user) return <Navigate to={'/login?next=' + encodeURIComponent(loc.pathname + loc.search)} replace />;
  if (staff && !(user.roles.includes('Admin') || user.roles.includes('Manager'))) return <div className="container page"><div className="empty"><div className="big"><Icon name="lock" size={48} /></div><h3>{t('You do not have access to this area.')}</h3><Link className="btn primary" to="/shop">{t('Back to shop')}</Link></div></div>;
  return <>{children}</>;
}
function NotFound() { const t = useT(); return <div className="container page"><div className="empty"><div className="big"><Icon name="search" size={48} /></div><h3>{t('Page not found')}</h3><Link className="btn primary" to="/shop">{t('Back to shop')}</Link></div></div>; }
function Footer() { const t = useT(); return <footer className="footer"><div className="container row"><span>© ShopSphere</span><span className="spacer" /><span>{t('A micro-frontend demo: React, Angular and Next.js.')}</span></div></footer>; }

export function App() {
  const user = useUser(); const loc = useLocation();
  const [, force] = useState(0);
  useEffect(() => { configureLogger({ getContext: () => ({ route: location.pathname, userId: user?.id }) }); }, [user?.id]);
  useEffect(() => { force((x) => x + 1); window.scrollTo(0, 0); }, [loc.pathname.split('/')[1]]);
  return <>
    <a href="#main" className="skip-link">Skip to content</a>
    <Header />
    <main id="main">
      <Routes>
        <Route path="/" element={<Navigate to="/shop" replace />} />
        <Route path="/login" element={user ? <Navigate to="/shop" replace /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to="/shop" replace /> : <Register />} />
        <Route path="/shop/*" element={<RemoteHost remoteKey="storefront" />} />
        <Route path="/account/forgot-password" element={<RemoteHost remoteKey="account" />} />
        <Route path="/account/reset-password" element={<RemoteHost remoteKey="account" />} />
        <Route path="/account/*" element={<Guard><RemoteHost remoteKey="account" /></Guard>} />
        <Route path="/admin/*" element={<Guard staff><RemoteHost remoteKey="admin" /></Guard>} />
        <Route path="/cart/*" element={<Guard><NextFrame key="co" base="/mfe-checkout" /></Guard>} />
        <Route path="/checkout/*" element={<Guard><NextFrame key="co" base="/mfe-checkout" /></Guard>} />
        <Route path="/orders/*" element={<Guard><NextFrame key="or" base="/mfe-orders" /></Guard>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </main>
    <Footer />
  </>;
}
