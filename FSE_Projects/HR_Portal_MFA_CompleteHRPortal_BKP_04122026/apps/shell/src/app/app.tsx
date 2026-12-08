import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { NAV, REMOTES } from '@hrp/api-contract';
import { ShellLayout } from './layout/ShellLayout';
import { LoginPage, ForgotPage, ResetPage } from './pages/Auth';
import { AccountPage } from './pages/Account';
import { InboxPage } from './pages/Inbox';
import { NotificationsPage } from './pages/Notifications';
import { Forbidden, NotFound } from './pages/Misc';
import { RemoteHost } from './remotes';
import { session } from './session';
import {
  sessionExpired,
  setUser,
  useAppDispatch,
  useAppSelector,
} from './state/store';
import { useToastFn } from './toast';
import { useT } from '@hrp/ui-react';

/** Route guard: the remote's menu entries (NAV) define who may enter; a remote is open when any of its entries is visible. */
function Guarded({ remote }: { remote: string }) {
  const user = useAppSelector((s) => s.auth.user);
  const base = REMOTES[remote].base;
  const items = NAV.flatMap((g) => g.children ?? [g]).filter((i) =>
    i.path?.startsWith(base)
  );
  const allowed =
    items.length === 0 ||
    items.some((i) => !i.roles?.length || session.hasRole(...i.roles));
  if (!user) return null;
  return allowed ? <RemoteHost remoteKey={remote} /> : <Forbidden />;
}

export default function App() {
  const dispatch = useAppDispatch();
  const t = useT();
  const toast = useToastFn();
  useEffect(() => {
    const off = session.onChange((u) => {
      const had = !!session.user();
      dispatch(setUser(u));
      if (!u && had) dispatch(sessionExpired());
    });
    session
      .restore()
      .then((u) => dispatch(setUser(u)))
      .catch(() => dispatch(setUser(null)));
    return off;
  }, [dispatch]);
  void t;
  void toast;
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPage />} />
      <Route path="/reset-password" element={<ResetPage />} />
      <Route element={<ShellLayout />}>
        <Route index element={<Navigate to="/ess/dashboard" replace />} />
        <Route path="account" element={<AccountPage />} />
        <Route path="inbox" element={<InboxPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="forbidden" element={<Forbidden />} />
        {Object.keys(REMOTES).map((k) => (
          <Route key={k} path={`${k}/*`} element={<Guarded remote={k} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
