import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api, type ApiError } from '@ecom/api-contract';
import { Alert, Button, Form, Icon, Strength, hasErrors, useT, type Field } from '@ecom/ui-react';
import { session } from './session';
import { toastFn } from './toast';
import { bus } from './bus';

const next = (s: string) => { const n = new URLSearchParams(s).get('next'); return n && n.startsWith('/') && !n.startsWith('//') ? n : '/shop'; };

export function Login() {
  const t = useT(); const nav = useNavigate(); const loc = useLocation();
  const [m, setM] = useState<Record<string, any>>({ userNameOrEmail: '', password: '', remember: false }); const [touched, setTouched] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState<ApiError | null>(null);
  const fields: Field[] = [{ key: 'userNameOrEmail', label: 'Username or e-mail', required: true, autoComplete: 'username', full: true }, { key: 'password', label: 'Password', type: 'password', required: true, autoComplete: 'current-password', full: true }, { key: 'remember', label: 'Remember me', type: 'checkbox', hint: 'Keep me signed in on this device', full: true }];
  const go = async () => { setTouched(true); if (hasErrors(fields, m)) return; setBusy(true); setErr(null); try { const u = await session.login(m['userNameOrEmail'], m['password'], !!m['remember']); toastFn('success', t('Welcome back, {name}!', { name: u.firstName || u.userName })); bus.emit('counts'); nav(next(loc.search), { replace: true }); } catch (e) { setErr(e as ApiError); } finally { setBusy(false); } };
  return <div className="container auth-wrap"><div className="card auth-card"><h1 style={{ marginTop: 0 }}>{t('Sign in')}</h1><p className="muted">{t('Welcome back — sign in to continue shopping.')}</p>
    <form onSubmit={(e) => { e.preventDefault(); void go(); }} noValidate>
      {err && <div className="mb-2"><Alert kind="err">{err.status === 401 || err.status === 400 ? t('Invalid username or password.') : err.status === 423 || /lock/i.test(err.message) ? t('This account is locked. Try again later.') : err.message}{err.correlationId && <div className="small mono">{err.correlationId}</div>}</Alert></div>}
      <Form fields={fields} model={m} onChange={setM} touched={touched} />
      <Button variant="primary" type="submit" loading={busy} className="mt-2" style={{ width: '100%' }}>{t('Sign in')}</Button></form>
    <div className="row mt-2"><Link to="/account/forgot-password">{t('Forgot password?')}</Link><span className="spacer" /><Link to="/register">{t('Create account')}</Link></div>
    <div className="alert info mt-2 small"><Icon name="info" size={16} /><div className="grow">{t('Demo accounts are listed in the run guide (admin@ecommerce.local, customer1@example.com).')}</div></div>
  </div></div>;
}

export function Register() {
  const t = useT(); const nav = useNavigate();
  const [m, setM] = useState<Record<string, any>>({ firstName: '', lastName: '', userName: '', email: '', password: '', confirm: '', terms: false }); const [touched, setTouched] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState<ApiError | null>(null);
  const fields: Field[] = [{ key: 'firstName', label: 'First name', required: true, maxLength: 60 }, { key: 'lastName', label: 'Last name', required: true, maxLength: 60 }, { key: 'userName', label: 'Username', required: true, minLength: 3, maxLength: 40, pattern: '^[A-Za-z0-9._-]+$', hint: 'Letters, digits, dot, dash, underscore', full: true, autoComplete: 'username' }, { key: 'email', label: 'E-mail', type: 'email', required: true, full: true, autoComplete: 'email' }, { key: 'password', label: 'Password', type: 'password', required: true, minLength: 8, full: true, autoComplete: 'new-password', hint: 'At least 8 characters with upper, lower, digit and symbol' }, { key: 'confirm', label: 'Confirm password', type: 'password', required: true, full: true, autoComplete: 'new-password' }, { key: 'terms', label: 'Terms', type: 'checkbox', required: true, hint: 'I agree to the terms and privacy policy', full: true }];
  const mismatch = touched && m['confirm'] && m['confirm'] !== m['password'];
  const go = async () => {
    setTouched(true); if (hasErrors(fields, m) || m['confirm'] !== m['password']) return; setBusy(true); setErr(null);
    try {
      const r: any = await api.identity.postAuthRegister({ body: { userName: m['userName'], email: m['email'], password: m['password'], firstName: m['firstName'], lastName: m['lastName'] } });
      if (r?.emailConfirmationToken) { try { await api.identity.postAuthConfirmEmail({ body: { userId: r.userId ?? r.id, token: r.emailConfirmationToken } }); } catch { /* confirmation optional in dev */ } }
      await session.login(m['userName'], m['password'], false); toastFn('success', t('Account created. Welcome!')); nav('/shop', { replace: true });
    } catch (e) { setErr(e as ApiError); } finally { setBusy(false); }
  };
  return <div className="container auth-wrap"><div className="card auth-card" style={{ width: 'min(560px,100%)' }}><h1 style={{ marginTop: 0 }}>{t('Create your account')}</h1><p className="muted">{t('Join to track orders, save a wishlist and check out faster.')}</p>
    <form onSubmit={(e) => { e.preventDefault(); void go(); }} noValidate>
      {err && <div className="mb-2"><Alert kind="err">{err.message}{(err as any).errors && <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>{Object.values((err as any).errors).flat().map((x: any, i: number) => <li key={i}>{String(x)}</li>)}</ul>}</Alert></div>}
      <Form fields={fields} model={m} onChange={setM} touched={touched} />
      {m['password'] && <div className="mt-1"><Strength value={m['password']} /></div>}
      {mismatch && <span className="error" role="alert">{t('Passwords do not match')}</span>}
      <Button variant="primary" type="submit" loading={busy} className="mt-2" style={{ width: '100%' }}>{t('Create account')}</Button></form>
    <div className="row mt-2"><span className="muted">{t('Already have an account?')}</span><Link to="/login">{t('Sign in')}</Link></div>
  </div></div>;
}
