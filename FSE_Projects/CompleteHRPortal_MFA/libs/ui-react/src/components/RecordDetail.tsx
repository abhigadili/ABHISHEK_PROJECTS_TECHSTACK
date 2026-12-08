import { useRef, useState, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Chip from '@mui/material/Chip';
import Skeleton from '@mui/material/Skeleton';
import { recordsApi, type CollectionUi, type FieldDef, type RecordView } from '@hrp/api-contract';
import { statusLabel } from '@hrp/i18n';
import { bcp47 } from '@hrp/i18n';
import { download, fmtDate, fmtDateTime, fmtMoney, titleCase } from '@hrp/utils';
import { useHttp, useLocale, useT, useToast } from '../host';
import { useEmployeeMap } from '../hooks';
import { Icon, StatusChip, ConfirmDialog } from './basics';
import { SafeHtml } from './RichText';

export function fieldValue(f: FieldDef, r: RecordView): any {
  if (f.core === 'title') return r.title;
  if (f.core) return (r as any)[f.core];
  return r.data?.[f.key];
}

export function FieldView({
  f,
  value,
  locale,
  empMap,
}: {
  f: FieldDef;
  value: any;
  locale: string;
  empMap?: Record<string, { fullName: string }>;
}): ReactNode {
  if (value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length))
    return <span className="hrp-muted">—</span>;
  switch (f.type) {
    case 'money':
      return fmtMoney(value, locale);
    case 'date':
      return fmtDate(value, locale);
    case 'datetime':
      return fmtDateTime(value, locale);
    case 'bool':
      return value ? 'Yes' : 'No';
    case 'richtext':
      return <SafeHtml html={String(value)} />;
    case 'tags':
      return (
        <span style={{ display: 'inline-flex', gap: 4, flexWrap: 'wrap' }}>
          {(value as string[]).map((v) => (
            <Chip key={v} size="small" label={v} />
          ))}
        </span>
      );
    case 'employee':
      return empMap?.[value]?.fullName ?? value;
    case 'select':
      return titleCase(String(value));
    case 'rating':
      return '★'.repeat(Number(value)) + '☆'.repeat(Math.max(0, 5 - Number(value)));
    case 'textarea':
      return <span style={{ whiteSpace: 'pre-wrap' }}>{String(value)}</span>;
    default:
      return String(value);
  }
}

export interface RecordDetailProps {
  ui: CollectionUi;
  id: string | null;
  onClose: () => void;
  onEdit?: (r: RecordView) => void;
  onChanged?: () => void;
  extraActions?: (r: RecordView) => ReactNode;
}

const NEEDS_COMMENT = new Set(['REJECTED', 'CANCELLED', 'ESCALATED', 'ON_HOLD', 'WITHDRAWN', 'REOPENED']);

export function RecordDetail({ ui, id, onClose, onEdit, onChanged, extraActions }: RecordDetailProps) {
  const http = useHttp();
  const api = recordsApi(http, ui.module);
  const t = useT();
  const toast = useToast();
  const locale = useLocale();
  const qc = useQueryClient();
  const empMap = useEmployeeMap().data;
  const [tab, setTab] = useState(0);
  const [comment, setComment] = useState('');
  const [pending, setPending] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [confirmDel, setConfirmDel] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const key = ['rec', ui.module, ui.name];
  const rec = useQuery({ queryKey: [...key, 'one', id], queryFn: () => api.get(ui.name, id!), enabled: !!id });
  const timeline = useQuery({
    queryKey: [...key, 'tl', id],
    queryFn: () => api.timeline(ui.name, id!),
    enabled: !!id && tab === 1,
  });
  const files = useQuery({
    queryKey: [...key, 'files', id],
    queryFn: () => api.attachments(ui.name, id!),
    enabled: !!id && tab === 2,
  });
  const refresh = () => {
    qc.invalidateQueries({ queryKey: key });
    onChanged?.();
  };
  const trans = useMutation({
    mutationFn: ({ to, c }: { to: string; c?: string }) => api.transition(ui.name, id!, to, c),
    onSuccess: () => {
      toast('success', t('toast.transitioned'));
      setPending(null);
      setReason('');
      refresh();
    },
    onError: (e: any) => toast('error', e.message),
  });
  const addComment = useMutation({
    mutationFn: () => api.comment(ui.name, id!, comment),
    onSuccess: () => {
      setComment('');
      qc.invalidateQueries({ queryKey: [...key, 'tl', id] });
    },
    onError: (e: any) => toast('error', e.message),
  });
  const upload = useMutation({
    mutationFn: (f: File) => api.attach(ui.name, id!, f),
    onSuccess: () => {
      toast('success', t('toast.uploaded'));
      qc.invalidateQueries({ queryKey: [...key, 'files', id] });
    },
    onError: (e: any) => toast('error', e.message),
  });
  const del = useMutation({
    mutationFn: () => api.remove(ui.name, id!),
    onSuccess: () => {
      toast('success', t('toast.deleted'));
      setConfirmDel(false);
      onClose();
      refresh();
    },
    onError: (e: any) => toast('error', e.message),
  });
  const r = rec.data;
  const lc = bcp47(locale);
  return (
    <Drawer anchor="right" open={!!id} onClose={onClose} PaperProps={{ sx: { width: { xs: '100%', sm: 560 } } }}>
      <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16, height: '100%' }}>
        <div className="hrp-row" style={{ alignItems: 'flex-start' }}>
          <div style={{ minWidth: 0 }}>
            <div className="hrp-muted" style={{ fontSize: 12 }}>
              {ui.singular} · {r?.refCode}
            </div>
            <h2 style={{ margin: '2px 0 6px', fontSize: 20, wordBreak: 'break-word' }}>
              {r?.title ?? <Skeleton width={220} />}
            </h2>
            {r && <StatusChip status={r.status} />}
          </div>
          <span className="hrp-spacer" />
          {r?.canEdit && onEdit && (
            <IconButton aria-label="edit" onClick={() => onEdit(r)}>
              <Icon name="edit" />
            </IconButton>
          )}
          {r?.canEdit && (
            <IconButton aria-label="delete" onClick={() => setConfirmDel(true)}>
              <Icon name="delete_outline" />
            </IconButton>
          )}
          <IconButton aria-label="close" onClick={onClose}>
            <Icon name="close" />
          </IconButton>
        </div>
        {r && (r.nextStatuses.length > 0 || extraActions) && (
          <div className="hrp-actions">
            {r.nextStatuses.map((s) => (
              <Button
                key={s}
                size="small"
                variant={['REJECTED', 'CANCELLED', 'WITHDRAWN'].includes(s) ? 'outlined' : 'contained'}
                color={['REJECTED', 'CANCELLED', 'WITHDRAWN', 'ESCALATED'].includes(s) ? 'error' : 'primary'}
                disabled={trans.isPending}
                onClick={() => (NEEDS_COMMENT.has(s) ? setPending(s) : trans.mutate({ to: s }))}
              >
                → {statusLabel(locale, s)}
              </Button>
            ))}
            {extraActions?.(r)}
          </div>
        )}
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable">
          <Tab label={t('common.details')} />
          <Tab label={`${t('common.timeline')} / ${t('common.comments')}`} />
          <Tab label={t('common.attachments')} />
        </Tabs>
        <div style={{ flex: 1, overflow: 'auto', minHeight: 0 }}>
          {tab === 0 && r && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14 }}>
              {!ui.noOwner && (
                <div>
                  <div className="hrp-muted" style={{ fontSize: 12 }}>
                    {t('common.owner')}
                  </div>
                  <div>{r.ownerName ?? '—'}</div>
                </div>
              )}
              {r.assigneeEmployeeId && (
                <div>
                  <div className="hrp-muted" style={{ fontSize: 12 }}>
                    {t('common.assigned')}
                  </div>
                  <div>{empMap?.[r.assigneeEmployeeId]?.fullName ?? r.assigneeEmployeeId}</div>
                </div>
              )}
              {ui.fields
                .filter((f) => f.core !== 'title')
                .map((f) => (
                  <div
                    key={f.key}
                    style={{ gridColumn: f.full || f.type === 'richtext' ? '1 / -1' : undefined, minWidth: 0 }}
                  >
                    <div className="hrp-muted" style={{ fontSize: 12 }}>
                      {f.label}
                    </div>
                    <div style={{ wordBreak: 'break-word' }}>
                      <FieldView f={f} value={fieldValue(f, r)} locale={lc} empMap={empMap as any} />
                    </div>
                  </div>
                ))}
              <div>
                <div className="hrp-muted" style={{ fontSize: 12 }}>
                  {t('common.created')}
                </div>
                <div>{fmtDateTime(r.createdAt, lc)}</div>
              </div>
              <div>
                <div className="hrp-muted" style={{ fontSize: 12 }}>
                  {t('common.updated')}
                </div>
                <div>{fmtDateTime(r.updatedAt, lc)}</div>
              </div>
            </div>
          )}
          {tab === 1 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {(timeline.data ?? []).map((c) => (
                <div key={c.id} style={{ display: 'flex', gap: 10 }}>
                  <span
                    className="hrp-avatar"
                    style={{
                      width: 30,
                      height: 30,
                      fontSize: 11,
                      background: c.kind === 'STATUS' ? 'var(--hrp-neutral-soft)' : undefined,
                    }}
                  >
                    {c.kind === 'STATUS' ? (
                      <Icon name="sync_alt" size={16} />
                    ) : (
                      (c.authorName || '?').slice(0, 2).toUpperCase()
                    )}
                  </span>
                  <div>
                    <div style={{ fontSize: 12 }}>
                      <strong>{c.authorName}</strong>{' '}
                      <span className="hrp-muted">· {fmtDateTime(c.createdAt, lc)}</span>
                    </div>
                    <div
                      style={{
                        color: c.kind === 'STATUS' ? 'var(--hrp-text-muted)' : undefined,
                        whiteSpace: 'pre-wrap',
                      }}
                    >
                      {c.body}
                    </div>
                  </div>
                </div>
              ))}
              <div className="hrp-row" style={{ alignItems: 'flex-start' }}>
                <TextField
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder={t('common.comment')}
                  multiline
                  maxRows={4}
                />
                <Button
                  variant="contained"
                  disabled={!comment.trim() || addComment.isPending}
                  onClick={() => addComment.mutate()}
                >
                  {t('common.send')}
                </Button>
              </div>
            </div>
          )}
          {tab === 2 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {(files.data ?? []).map((a) => (
                <div key={a.id} className="hrp-row hrp-card" style={{ padding: 12 }}>
                  <Icon name="attach_file" />
                  <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {a.fileName}
                  </span>
                  <span className="hrp-muted">{Math.max(1, Math.round(a.sizeBytes / 1024))} KB</span>
                  <IconButton
                    aria-label="download"
                    onClick={async () => {
                      download(await api.download(ui.name, id!, a.id), a.fileName);
                      toast('info', t('toast.downloaded'));
                    }}
                  >
                    <Icon name="download" />
                  </IconButton>
                </div>
              ))}
              {files.data?.length === 0 && <div className="hrp-muted">—</div>}
              <input
                ref={fileRef}
                type="file"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) upload.mutate(f);
                  e.target.value = '';
                }}
              />
              <div>
                <Button
                  variant="outlined"
                  startIcon={<Icon name="upload" />}
                  onClick={() => fileRef.current?.click()}
                  disabled={upload.isPending}
                >
                  {t('common.upload')}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
      <Dialog open={!!pending} onClose={() => setPending(null)} fullWidth maxWidth="xs">
        <DialogTitle>→ {pending && statusLabel(locale, pending)}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            multiline
            minRows={3}
            label={t('common.reason')}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setPending(null)}>{t('common.cancel')}</Button>
          <Button
            variant="contained"
            disabled={trans.isPending}
            onClick={() => trans.mutate({ to: pending!, c: reason })}
          >
            {t('common.confirmBtn')}
          </Button>
        </DialogActions>
      </Dialog>
      <ConfirmDialog
        open={confirmDel}
        danger
        onClose={() => setConfirmDel(false)}
        onConfirm={() => del.mutateAsync()}
        confirmLabel={t('common.delete')}
      />
    </Drawer>
  );
}
