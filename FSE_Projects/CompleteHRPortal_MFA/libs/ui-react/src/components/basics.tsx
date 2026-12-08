import { type ReactNode, useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContentText from '@mui/material/DialogContentText';
import Skeleton from '@mui/material/Skeleton';
import { STATUS_TONE } from '@hrp/api-contract';
import { statusLabel } from '@hrp/i18n';
import { useLocale, useT } from '../host';

export const Icon = ({
  name,
  size,
  color,
  style,
}: {
  name: string;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}) => (
  <span className="material-icons" aria-hidden style={{ fontSize: size, color, ...style }}>
    {name}
  </span>
);

export function PageHeader({
  title,
  subtitle,
  actions,
  back,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  back?: ReactNode;
}) {
  return (
    <div className="hrp-page-head">
      <div>
        {back}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="hrp-actions">{actions}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'primary',
  loading,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: string;
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  loading?: boolean;
}) {
  const colors: Record<string, [string, string]> = {
    primary: ['var(--hrp-primary-soft)', 'var(--hrp-primary)'],
    success: ['var(--hrp-success-soft)', 'var(--hrp-success)'],
    warning: ['var(--hrp-warning-soft)', 'var(--hrp-warning)'],
    danger: ['var(--hrp-danger-soft)', 'var(--hrp-danger)'],
    info: ['var(--hrp-info-soft)', 'var(--hrp-info)'],
  };
  return (
    <div className="hrp-card hrp-stat">
      {icon && (
        <span className="icon" style={{ background: colors[tone][0], color: colors[tone][1] }}>
          <Icon name={icon} />
        </span>
      )}
      <span className="label">{label}</span>
      {loading ? <Skeleton width={90} height={40} /> : <span className="value">{value}</span>}
      {hint && <span className="hint">{hint}</span>}
    </div>
  );
}

export function StatusChip({ status }: { status?: string }) {
  const locale = useLocale();
  if (!status) return null;
  const tone = STATUS_TONE[status] ?? 'neutral';
  return <span className={`hrp-chip ${tone === 'neutral' ? '' : tone}`}>{statusLabel(locale, status)}</span>;
}

export function Chip({
  children,
  tone = 'primary',
}: {
  children: ReactNode;
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
}) {
  return <span className={`hrp-chip ${tone === 'neutral' ? '' : tone}`}>{children}</span>;
}

export function EmptyState({
  icon = 'inbox',
  title,
  hint,
  action,
}: {
  icon?: string;
  title?: string;
  hint?: string;
  action?: ReactNode;
}) {
  const t = useT();
  return (
    <div className="hrp-empty">
      <Icon name={icon} size={44} />
      <strong>{title ?? t('common.noData')}</strong>
      <span>{hint ?? t('common.noDataHint')}</span>
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const t = useT();
  const msg = (error as any)?.message || t('toast.error');
  return (
    <div className="hrp-empty">
      <Icon name="error_outline" size={44} color="var(--hrp-danger)" />
      <strong>{msg}</strong>
      {onRetry && (
        <Button variant="outlined" onClick={onRetry} startIcon={<Icon name="refresh" />}>
          {t('common.retry')}
        </Button>
      )}
    </div>
  );
}

export const SkeletonRows = ({ rows = 6, height = 40 }: { rows?: number; height?: number }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 16 }}>
    {Array.from({ length: rows }).map((_, i) => (
      <Skeleton key={i} variant="rounded" height={height} />
    ))}
  </div>
);

export function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel,
  danger,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title?: string;
  text?: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
}) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>{title ?? t('common.confirm')}</DialogTitle>
      <DialogContent>
        <DialogContentText>{text ?? t('common.confirmDelete')}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>{t('common.cancel')}</Button>
        <Button
          variant="contained"
          color={danger ? 'error' : 'primary'}
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await onConfirm();
            } finally {
              setBusy(false);
            }
          }}
        >
          {confirmLabel ?? t('common.confirmBtn')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function Avatar({ name }: { name?: string }) {
  const i = (name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
  return <span className="hrp-avatar">{i}</span>;
}
