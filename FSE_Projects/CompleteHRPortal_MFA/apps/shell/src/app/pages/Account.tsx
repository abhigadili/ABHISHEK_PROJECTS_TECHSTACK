import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Alert from '@mui/material/Alert';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import { PageHeader, Icon, useT, useUser, EmptyState } from '@hrp/ui-react';
import { fmtDateTime } from '@hrp/utils';
import { ROLE_LABELS } from '@hrp/api-contract';
import { http, session } from '../session';
import { useToastFn } from '../toast';
import { passwordRule } from './Auth';

export function AccountPage() {
  const t = useT();
  const user = useUser();
  const toast = useToastFn();
  const nav = useNavigate();
  const qc = useQueryClient();
  const [sp] = useSearchParams();
  const [err, setErr] = useState('');
  const schema = z
    .object({
      currentPassword: z.string().min(1, t('val.required')),
      newPassword: z.string().regex(passwordRule, t('val.passwordRule')),
      confirm: z.string(),
    })
    .refine((v) => v.newPassword === v.confirm, { path: ['confirm'], message: t('val.match') });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { currentPassword: '', newPassword: '', confirm: '' } });
  const sec = useQuery({
    queryKey: ['security-me'],
    queryFn: () => http.get<any>('/api/v1/auth/me/security'),
    retry: false,
  });
  const sessions = useQuery({
    queryKey: ['sessions-me'],
    queryFn: () => http.get<any[]>('/api/v1/auth/me/sessions'),
    retry: false,
  });
  const history = useQuery({
    queryKey: ['login-history-me'],
    queryFn: () => http.get<any[]>('/api/v1/auth/me/login-history'),
    retry: false,
  });
  const tfa = useMutation({
    mutationFn: (enabled: boolean) => http.put<any>('/api/v1/auth/me/two-factor', { enabled }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['security-me'] }),
    onError: (e: any) => toast('error', e.message),
  });
  const revoke = useMutation({
    mutationFn: () => http.post('/api/v1/auth/me/sessions/revoke-others'),
    onSuccess: () => {
      toast('success', t('toast.updated'));
      qc.invalidateQueries({ queryKey: ['sessions-me'] });
    },
  });
  return (
    <div className="hrp-page">
      <PageHeader
        title={t('header.security')}
        subtitle={`${user?.username} · ${(user?.roles ?? [])
          .map((r) => t(`role.${r}`, ROLE_LABELS[r] ?? r))
          .join(', ')}`}
      />
      {sp.get('force') && <Alert severity="warning">You must change your password before continuing.</Alert>}
      <div className="hrp-grid cols-2">
        <section className="hrp-card">
          <h2>
            <Icon name="lock" />
            {t('auth.change')}
          </h2>
          {err && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {err}
            </Alert>
          )}
          <form
            onSubmit={handleSubmit(async (v) => {
              setErr('');
              try {
                await http.post('/api/v1/auth/change-password', {
                  currentPassword: v.currentPassword,
                  newPassword: v.newPassword,
                });
                toast('success', t('auth.passwordChanged'));
                reset();
                await session.logout();
                nav('/login');
              } catch (e: any) {
                setErr(e.fieldErrors ? Object.values(e.fieldErrors).join(', ') : e.message);
              }
            })}
            noValidate
            style={{ display: 'grid', gap: 14 }}
          >
            <TextField
              label={t('auth.currentPassword')}
              type="password"
              autoComplete="current-password"
              {...register('currentPassword')}
              error={!!errors.currentPassword}
              helperText={errors.currentPassword?.message}
            />
            <TextField
              label={t('auth.newPassword')}
              type="password"
              autoComplete="new-password"
              {...register('newPassword')}
              error={!!errors.newPassword}
              helperText={errors.newPassword?.message ?? t('val.passwordRule')}
            />
            <TextField
              label={t('auth.confirmPassword')}
              type="password"
              autoComplete="new-password"
              {...register('confirm')}
              error={!!errors.confirm}
              helperText={errors.confirm?.message}
            />
            <div>
              <Button type="submit" variant="contained" disabled={isSubmitting}>
                {t('auth.change')}
              </Button>
            </div>
          </form>
        </section>
        <section className="hrp-card">
          <h2>
            <Icon name="verified_user" />
            {t('auth.twoFactor')}
          </h2>
          <p className="hrp-muted">
            Adds a one-time-code step at sign-in. This is a demonstration of the flow — the code is displayed to the
            user in the API response instead of being sent through an authenticator app.
          </p>
          <FormControlLabel
            control={
              <Switch
                checked={!!sec.data?.twoFactorEnabled}
                onChange={(e) => tfa.mutate(e.target.checked)}
                disabled={tfa.isPending || sec.isError}
              />
            }
            label={sec.data?.twoFactorEnabled ? 'Enabled' : 'Disabled'}
          />
          {sec.isError && <div className="hrp-muted">Security settings are unavailable.</div>}
          <h2 style={{ marginTop: 24 }}>
            <Icon name="devices" />
            Active sessions
          </h2>
          {(sessions.data ?? []).map((s: any) => (
            <div key={s.id} className="hrp-row" style={{ padding: '6px 0' }}>
              <Icon name="computer" />
              <span>
                {s.userAgent || 'Browser'}{' '}
                <span className="hrp-muted">
                  · {s.ipAddress} · {fmtDateTime(s.createdAt)}
                </span>
              </span>
            </div>
          ))}
          {sessions.data?.length === 0 && <div className="hrp-muted">—</div>}
          <Button sx={{ mt: 1 }} onClick={() => revoke.mutate()} disabled={revoke.isPending}>
            Sign out other sessions
          </Button>
        </section>
      </div>
      <section className="hrp-card flush">
        <div style={{ padding: '16px 20px 0' }}>
          <h2>
            <Icon name="history" />
            Login history
          </h2>
        </div>
        {history.data?.length ? (
          <div className="hrp-table-wrap">
            <table className="hrp-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Result</th>
                  <th>IP address</th>
                  <th>Device</th>
                </tr>
              </thead>
              <tbody>
                {history.data.map((h: any, i: number) => (
                  <tr key={i}>
                    <td>{fmtDateTime(h.at || h.createdAt)}</td>
                    <td>
                      <span className={`hrp-chip ${h.success ? 'success' : 'danger'}`}>
                        {h.success ? 'Success' : 'Failed'}
                      </span>
                    </td>
                    <td>{h.ipAddress}</td>
                    <td>{h.userAgent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon="history" />
        )}
      </section>
    </div>
  );
}
