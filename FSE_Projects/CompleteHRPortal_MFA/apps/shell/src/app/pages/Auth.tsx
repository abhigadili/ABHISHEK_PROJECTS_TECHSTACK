import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import { LOCALES } from '@hrp/i18n';
import { Icon, useT } from '@hrp/ui-react';
import { http, session } from '../session';
import { useAppSelector, useAppDispatch, clearNotice } from '../state/store';
import { usePrefs } from '../prefs';
import { useToastFn } from '../toast';
import { APP_TITLE } from '../config';

function AuthFrame({ children }: { children: React.ReactNode }) {
  const t = useT();
  const prefs = usePrefs();
  return (
    <div className="auth-wrap">
      <section className="auth-hero">
        <div className="hrp-row">
          <span
            className="logo"
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'rgba(255,255,255,.16)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <Icon name="diversity_3" size={26} />
          </span>
          <strong style={{ fontSize: 20 }}>{t('app.name', APP_TITLE)}</strong>
        </div>
        <div>
          <h1>{t('app.tagline')}</h1>
          <p style={{ opacity: 0.85, maxWidth: 460, fontSize: 16 }}>
            Leave, attendance, payroll, recruitment, performance, learning and more — one secure workspace for every
            role.
          </p>
          <ul>
            {[
              'Self-service for every employee',
              'Approvals, workflows and task inbox',
              'Payroll, tax and statutory (demo) calculations',
              'Analytics with interactive charts and exports',
            ].map((x) => (
              <li key={x}>
                <Icon name="check_circle" size={18} />
                {x}
              </li>
            ))}
          </ul>
        </div>
        <small style={{ opacity: 0.6 }}>
          © {new Date().getFullYear()} {APP_TITLE}
        </small>
      </section>
      <section className="auth-form">
        <div style={{ position: 'absolute', top: 16, right: 16 }}>
          <TextField
            select
            size="small"
            value={prefs.locale}
            onChange={(e) => prefs.setLocale(e.target.value as any)}
            sx={{ width: 130 }}
          >
            {LOCALES.map((l) => (
              <MenuItem key={l.code} value={l.code}>
                {l.label}
              </MenuItem>
            ))}
          </TextField>
        </div>
        <div className="auth-card">{children}</div>
      </section>
    </div>
  );
}

export function LoginPage() {
  const t = useT();
  const nav = useNavigate();
  const loc = useLocation();
  const toast = useToastFn();
  const dispatch = useAppDispatch();
  const { status, expiredNotice } = useAppSelector((s) => s.auth);
  const [show, setShow] = useState(false);
  const [err, setErr] = useState('');
  const [challenge, setChallenge] = useState<{ challengeId: string; demoCode?: string } | null>(null);
  const [code, setCode] = useState('');
  const schema = z.object({
    username: z.string().min(1, t('val.required')),
    password: z.string().min(1, t('val.required')),
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { username: '', password: '' } });
  const from = (loc.state as any)?.from || '/';
  if (status === 'authenticated') return <Navigate to={from} replace />;
  return (
    <AuthFrame>
      <div>
        <h2>{t('auth.welcome')}</h2>
        <p className="hrp-muted" style={{ margin: '4px 0 0' }}>
          {t('auth.signInHint')}
        </p>
      </div>
      {expiredNotice && (
        <Alert severity="warning" onClose={() => dispatch(clearNotice())}>
          {t('auth.expired')}
        </Alert>
      )}
      {err && <Alert severity="error">{err}</Alert>}
      {challenge && (
        <div style={{ display: 'grid', gap: 12 }}>
          <Alert severity="info">
            {t('auth.twoFactor')}: enter the 6-digit code.{' '}
            {challenge.demoCode && <strong>Demo code: {challenge.demoCode}</strong>}
          </Alert>
          <TextField
            label="Verification code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            autoFocus
            inputProps={{ inputMode: 'numeric', maxLength: 6 }}
          />
          <Button
            variant="contained"
            size="large"
            onClick={async () => {
              try {
                const u = await session.verifyTwoFactor(challenge.challengeId, code.trim());
                toast('success', t('toast.loggedIn'));
                nav(u.mustChangePassword ? '/account?force=1' : from, { replace: true });
              } catch (e: any) {
                setErr(e.message);
              }
            }}
          >
            Verify & sign in
          </Button>
        </div>
      )}
      <form
        hidden={!!challenge}
        onSubmit={handleSubmit(async (v) => {
          setErr('');
          try {
            const u = await session.login(v.username.trim(), v.password);
            if ('twoFactorRequired' in u) {
              setChallenge(u);
              return;
            }
            toast('success', t('toast.loggedIn'));
            nav(u.mustChangePassword ? '/account?force=1' : from, { replace: true });
          } catch (e: any) {
            setErr(
              e.status === 401 || e.status === 400
                ? t('auth.invalid')
                : e.status === 423
                ? e.message
                : e.message || t('header.apiDown')
            );
          }
        })}
        noValidate
        style={{ display: 'grid', gap: 16 }}
      >
        <TextField
          label={t('auth.username')}
          autoFocus
          autoComplete="username"
          {...register('username')}
          error={!!errors.username}
          helperText={errors.username?.message}
        />
        <TextField
          label={t('auth.password')}
          type={show ? 'text' : 'password'}
          autoComplete="current-password"
          {...register('password')}
          error={!!errors.password}
          helperText={errors.password?.message}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShow(!show)} aria-label="toggle password">
                  <Icon name={show ? 'visibility_off' : 'visibility'} />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size={18} /> : <Icon name="login" />}
        >
          {t('auth.signIn')}
        </Button>
      </form>
      <div className="hrp-row" style={{ justifyContent: 'space-between' }}>
        <Link to="/forgot-password">{t('auth.forgot')}</Link>
        <span className="hrp-muted" style={{ fontSize: 12.5 }}>
          {t('auth.registerInfo')}
        </span>
      </div>
    </AuthFrame>
  );
}

export function ForgotPage() {
  const t = useT();
  const nav = useNavigate();
  const [msg, setMsg] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const schema = z.object({ email: z.string().min(1, t('val.required')).email(t('val.email')) });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: '' } });
  return (
    <AuthFrame>
      <div>
        <h2>{t('auth.forgot')}</h2>
      </div>
      {msg && <Alert severity="success">{t('auth.resetSent')}</Alert>}
      {token && (
        <Alert
          severity="info"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => nav(`/reset-password?token=${encodeURIComponent(token)}`)}
            >
              {t('auth.reset')}
            </Button>
          }
        >
          Development mode: reset token returned by the API.
        </Alert>
      )}
      <form
        onSubmit={handleSubmit(async (v) => {
          const r: any = await http.post('/api/v1/auth/forgot-password', v).catch(() => ({}));
          setMsg(r?.message ?? 'sent');
          setToken(r?.resetToken ?? null);
        })}
        noValidate
        style={{ display: 'grid', gap: 16 }}
      >
        <TextField
          label="Email"
          type="email"
          {...register('email')}
          error={!!errors.email}
          helperText={errors.email?.message}
        />
        <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
          {t('auth.sendReset')}
        </Button>
      </form>
      <Link to="/login">{t('auth.backToLogin')}</Link>
    </AuthFrame>
  );
}

const pwRule = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])\S{8,72}$/;
export function ResetPage() {
  const t = useT();
  const nav = useNavigate();
  const toast = useToastFn();
  const [sp] = useSearchParams();
  const [err, setErr] = useState('');
  const schema = z
    .object({
      token: z.string().min(1, t('val.required')),
      newPassword: z.string().regex(pwRule, t('val.passwordRule')),
      confirm: z.string(),
    })
    .refine((v) => v.newPassword === v.confirm, { path: ['confirm'], message: t('val.match') });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { token: sp.get('token') ?? '', newPassword: '', confirm: '' },
  });
  return (
    <AuthFrame>
      <div>
        <h2>{t('auth.reset')}</h2>
      </div>
      {err && <Alert severity="error">{err}</Alert>}
      <form
        onSubmit={handleSubmit(async (v) => {
          try {
            await http.post('/api/v1/auth/reset-password', { token: v.token, newPassword: v.newPassword });
            toast('success', t('auth.passwordChanged'));
            nav('/login');
          } catch (e: any) {
            setErr(e.fieldErrors ? Object.values(e.fieldErrors).join(', ') : e.message);
          }
        })}
        noValidate
        style={{ display: 'grid', gap: 16 }}
      >
        <TextField
          label={t('auth.resetToken')}
          {...register('token')}
          error={!!errors.token}
          helperText={errors.token?.message}
        />
        <TextField
          label={t('auth.newPassword')}
          type="password"
          {...register('newPassword')}
          error={!!errors.newPassword}
          helperText={errors.newPassword?.message}
        />
        <TextField
          label={t('auth.confirmPassword')}
          type="password"
          {...register('confirm')}
          error={!!errors.confirm}
          helperText={errors.confirm?.message}
        />
        <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
          {t('auth.reset')}
        </Button>
      </form>
      <Link to="/login">{t('auth.backToLogin')}</Link>
    </AuthFrame>
  );
}

export const passwordRule = pwRule;
