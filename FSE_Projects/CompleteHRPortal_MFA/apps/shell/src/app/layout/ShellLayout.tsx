import { Suspense, useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import { Icon, useT } from '@hrp/ui-react';
import { API_BASE_URL } from '../config';
import { useAppSelector } from '../state/store';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import './shell.scss';

function ApiBanner() {
  const t = useT();
  const [down, setDown] = useState(false);
  const [n, setN] = useState(0);
  useEffect(() => {
    let off = false;
    const ping = () =>
      fetch(`${API_BASE_URL}/ping`)
        .then((r) => !off && setDown(!r.ok))
        .catch(() => !off && setDown(true));
    ping();
    const id = setInterval(ping, 30_000);
    return () => {
      off = true;
      clearInterval(id);
    };
  }, [n]);
  if (!down) return null;
  return (
    <div className="hrp-banner" role="alert">
      <Icon name="cloud_off" />
      {t('header.apiDown')}
      <span className="hrp-spacer" />
      <Button size="small" color="inherit" onClick={() => setN(n + 1)}>
        {t('header.retry')}
      </Button>
    </div>
  );
}

export function ShellLayout() {
  const { status } = useAppSelector((s) => s.auth);
  const loc = useLocation();
  if (status === 'booting') return <LinearProgress />;
  if (status === 'anonymous') return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search }} />;
  return (
    <div className="hrp-shell">
      <Sidebar />
      <div className="hrp-main">
        <Header />
        <ApiBanner />
        <main className="hrp-content">
          <Suspense fallback={<LinearProgress />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
