import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import {
  catalogOf,
  columnField,
  recordsApi,
  type CollectionUi,
  type FieldDef,
  type RecordInput,
  type RecordView,
} from '@hrp/api-contract';
import { statusLabel, bcp47 } from '@hrp/i18n';
import { debounce, fmtDate, fmtDateTime, fmtMoney, titleCase } from '@hrp/utils';
import { useHost, useHttp, useLocale, useT, useToast } from '../host';
import { useEmployeeMap } from '../hooks';
import { DataTable, type Column } from './DataTable';
import { FormDialog } from './Fields';
import { Icon, PageHeader, StatusChip } from './basics';
import { RecordDetail, fieldValue } from './RecordDetail';
import { Kanban } from './Kanban';

export const toInput = (ui: CollectionUi, v: Record<string, any>, extra: Partial<RecordInput> = {}): RecordInput => {
  const out: RecordInput = { title: '', data: {}, ...extra };
  for (const f of ui.fields) {
    let val = v[f.key];
    if (val === '' || val === undefined) val = null;
    if (f.core === 'title') out.title = val ?? '';
    else if (f.core) (out as any)[f.core] = val;
    else if (val !== null) out.data![f.key] = val;
    else if (v[f.key] === '') out.data![f.key] = null;
  }
  if (ui.fields.every((f) => f.core !== 'title')) out.title = v.title ?? '';
  return out;
};

export const titleField = (ui: CollectionUi): FieldDef => ({
  key: 'title',
  label: ui.titleLabel,
  type: 'text',
  core: 'title',
  required: true,
  full: true,
});

export const toDefaults = (ui: CollectionUi, r?: RecordView): Record<string, any> => {
  const d: Record<string, any> = {};
  for (const f of ui.fields)
    d[f.key] = r
      ? fieldValue(f, r) ?? (f.type === 'tags' ? [] : f.type === 'bool' ? false : '')
      : f.type === 'tags'
      ? []
      : f.type === 'bool'
      ? false
      : '';
  d.title = r?.title ?? '';
  return d;
};

export interface RecordWorkspaceProps {
  module: string;
  collection: string;
  title?: string;
  subtitle?: string;
  /** Pre-filled values for the "new" form and fixed list filters. */
  prefill?: Record<string, any>;
  hideHeader?: boolean;
  extraActions?: ReactNode;
  /** custom per-row extra action buttons inside the detail drawer */
  detailActions?: (r: RecordView) => ReactNode;
  /** override the new-form fields (e.g. hide a field) */
  fieldFilter?: (f: FieldDef) => boolean;
  allowKanban?: boolean;
  defaultScope?: 'all' | 'mine' | 'assigned';
}

export function RecordWorkspace({
  module,
  collection,
  title,
  subtitle,
  prefill,
  hideHeader,
  extraActions,
  detailActions,
  fieldFilter,
  allowKanban = true,
  defaultScope,
}: RecordWorkspaceProps) {
  const ui = catalogOf(module, collection);
  const http = useHttp();
  const api = useMemo(() => recordsApi(http, module), [http, module]);
  const t = useT();
  const toast = useToast();
  const locale = useLocale();
  const lc = bcp47(locale);
  const qc = useQueryClient();
  const empMap = useEmployeeMap().data;
  const [sp] = useSearchParams();
  const urlQ = sp.get('q') ?? '';
  const [q, setQ] = useState(urlQ);
  const [qLive, setQLive] = useState(urlQ);
  useEffect(() => {
    setQ(urlQ);
    setQLive(urlQ);
    setPage(0);
  }, [urlQ]);
  const [status, setStatus] = useState('');
  const [scope, setScope] = useState<'all' | 'mine' | 'assigned'>(defaultScope ?? 'all');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [sort, setSort] = useState('createdAt,desc');
  const [view, setView] = useState<'table' | 'board'>('table');
  const [openId, setOpenId] = useState<string | null>(null);
  const [form, setForm] = useState<{ record?: RecordView } | null>(null);

  const setQDebounced = useMemo(
    () =>
      debounce((v: string) => {
        setQ(v);
        setPage(0);
      }, 350),
    []
  );
  const info = useQuery({ queryKey: ['rec-info', module], queryFn: () => api.collections(), staleTime: 5 * 60_000 });
  const ci = info.data?.find((c) => c.name === collection);
  useEffect(() => {
    if (ci && !ci.canViewAll && scope === 'all') setScope('mine');
  }, [ci, scope]);
  const host = useHost();
  const autoOpened = useRef(false);
  useEffect(() => {
    if (
      ci &&
      (ci.canManage || ci.selfCreate) &&
      !autoOpened.current &&
      new URLSearchParams(host.location().search).get('new') === '1'
    ) {
      autoOpened.current = true;
      setForm({});
    }
  }, [ci, host]);
  const board = view === 'board';
  const key = ['rec', module, collection];
  const list = useQuery({
    queryKey: [...key, 'list', { q, status, scope, page, size, sort, board }],
    queryFn: () =>
      api.list(collection, {
        q,
        status,
        scope: scope === 'all' ? undefined : scope,
        page: board ? 0 : page,
        size: board ? 200 : size,
        sort,
      }),
    placeholderData: (p) => p,
    enabled: !!ci,
  });
  const stats = useQuery({
    queryKey: [...key, 'stats'],
    queryFn: () => api.stats(collection),
    enabled: !!ci?.canViewAll,
    retry: false,
  });
  const save = useMutation({
    mutationFn: async (v: Record<string, any>) => {
      const input = toInput(ui!, v, prefill ? undefined : undefined);
      if (prefill)
        for (const [k, val] of Object.entries(prefill))
          if (input.data && !(k in input.data) && !(k in input)) input.data[k] = val;
      return form?.record ? api.update(collection, form.record.id, input) : api.create(collection, input);
    },
    onSuccess: (r) => {
      toast('success', form?.record ? t('toast.updated') : t('toast.created'));
      setForm(null);
      qc.invalidateQueries({ queryKey: key });
      if (!form?.record) setOpenId(r.id);
    },
    onError: (e: any) => {
      if (!e.fieldErrors) toast('error', e.message);
      throw e;
    },
  });
  const move = useMutation({
    mutationFn: ({ r, to }: { r: RecordView; to: string }) => api.transition(collection, r.id, to),
    onSuccess: () => {
      toast('success', t('toast.transitioned'));
      qc.invalidateQueries({ queryKey: key });
    },
    onError: (e: any) => toast('error', e.message),
  });
  if (!ui)
    return (
      <div className="hrp-empty">
        Unknown collection {module}/{collection}
      </div>
    );

  const fields = [titleField(ui), ...ui.fields.filter((f) => f.core !== 'title').filter(fieldFilter ?? (() => true))];
  const cell = (f: FieldDef, r: RecordView) => {
    const v = fieldValue(f, r);
    if (v === undefined || v === null || v === '') return <span className="hrp-muted">—</span>;
    switch (f.type) {
      case 'money':
        return fmtMoney(v, lc);
      case 'date':
        return fmtDate(v, lc);
      case 'datetime':
        return fmtDateTime(v, lc);
      case 'bool':
        return v ? <Icon name="check_circle" color="var(--hrp-success)" /> : <span className="hrp-muted">—</span>;
      case 'select':
        return f.key === 'priority' ? (
          <span className={`hrp-chip ${v === 'URGENT' || v === 'HIGH' ? 'danger' : v === 'MEDIUM' ? 'warning' : ''}`}>
            {titleCase(v)}
          </span>
        ) : (
          titleCase(String(v))
        );
      case 'tags':
        return (v as string[]).slice(0, 3).join(', ') + ((v as string[]).length > 3 ? '…' : '');
      case 'employee':
        return empMap?.[v]?.fullName ?? v;
      case 'richtext':
        return String(v)
          .replace(/<[^>]+>/g, '')
          .slice(0, 60);
      case 'rating':
        return '★'.repeat(Number(v));
      default:
        return String(v).length > 60 ? String(v).slice(0, 60) + '…' : String(v);
    }
  };
  const columns: Column<RecordView>[] = [
    {
      key: 'refCode',
      header: 'Ref',
      sortable: true,
      width: 130,
      render: (r) => <span className="hrp-muted">{r.refCode}</span>,
    },
    { key: 'title', header: ui.titleLabel.split(' (')[0], sortable: true, render: (r) => <strong>{r.title}</strong> },
    ...ui.columns.map((k) => {
      const f = columnField(ui, k);
      return {
        key: f.core ?? `data.${f.key}`,
        header: f.label,
        sortable: !!f.core && ['category', 'priority', 'amount', 'dueDate'].includes(f.core),
        render: (r: RecordView) => cell(f, r),
      } as Column<RecordView>;
    }),
    ...(!ui.noOwner
      ? [
          {
            key: 'ownerName',
            header: t('common.owner'),
            sortable: true,
            render: (r: RecordView) => r.ownerName ?? '—',
          } as Column<RecordView>,
        ]
      : []),
    { key: 'status', header: t('common.status'), sortable: true, render: (r) => <StatusChip status={r.status} /> },
    { key: 'createdAt', header: t('common.created'), sortable: true, render: (r) => fmtDate(r.createdAt, lc) },
  ];
  const canCreate = !!ci && (ci.canManage || ci.selfCreate);
  const statuses = ci?.statuses ?? [];
  return (
    <div className="hrp-page">
      {!hideHeader && (
        <PageHeader
          title={title ?? t(`cat.${module}.${collection}`, ui.label)}
          subtitle={subtitle ?? ui.description}
          actions={
            <>
              {extraActions}
              {canCreate && (
                <Button variant="contained" startIcon={<Icon name="add" />} onClick={() => setForm({})}>
                  {t('common.new')} {ui.singular}
                </Button>
              )}
            </>
          }
        />
      )}
      {stats.data && stats.data.byStatus.length > 0 && (
        <div className="hrp-actions" role="group" aria-label="status summary">
          <button
            className={`hrp-chip ${status === '' ? 'primary' : ''}`}
            style={{ border: 0, cursor: 'pointer' }}
            onClick={() => {
              setStatus('');
              setPage(0);
            }}
          >
            {t('common.all')} · {stats.data.total}
          </button>
          {stats.data.byStatus.map((s) => (
            <button
              key={s.status}
              className={`hrp-chip ${status === s.status ? 'primary' : ''}`}
              style={{ border: 0, cursor: 'pointer' }}
              onClick={() => {
                setStatus(status === s.status ? '' : s.status);
                setPage(0);
              }}
            >
              {statusLabel(locale, s.status)} · {s.count}
            </button>
          ))}
        </div>
      )}
      <div className="hrp-card flush">
        <div className="hrp-row" style={{ padding: 14, flexWrap: 'wrap' }}>
          <TextField
            value={qLive}
            onChange={(e) => {
              setQLive(e.target.value);
              setQDebounced(e.target.value);
            }}
            placeholder={t('common.search')}
            sx={{ maxWidth: 320 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Icon name="search" />
                </InputAdornment>
              ),
            }}
          />
          {statuses.length > 0 && (
            <TextField
              select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(0);
              }}
              sx={{ maxWidth: 200 }}
              label={t('common.status')}
              InputLabelProps={{ shrink: true }}
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value="">{t('common.all')}</MenuItem>
              {statuses.map((s) => (
                <MenuItem key={s} value={s}>
                  {statusLabel(locale, s)}
                </MenuItem>
              ))}
            </TextField>
          )}
          {ci?.canViewAll && (
            <ToggleButtonGroup size="small" exclusive value={scope} onChange={(_, v) => v && (setScope(v), setPage(0))}>
              <ToggleButton value="all">{t('common.all')}</ToggleButton>
              <ToggleButton value="mine">{t('common.mine')}</ToggleButton>
              <ToggleButton value="assigned">{t('common.assigned')}</ToggleButton>
            </ToggleButtonGroup>
          )}
          <span className="hrp-spacer" />
          {hideHeader && canCreate && (
            <Button variant="contained" startIcon={<Icon name="add" />} onClick={() => setForm({})}>
              {t('common.new')} {ui.singular}
            </Button>
          )}
          {ui.kanban && allowKanban && (
            <ToggleButtonGroup size="small" exclusive value={view} onChange={(_, v) => v && setView(v)}>
              <ToggleButton value="table" aria-label="table">
                <Icon name="table_rows" />
              </ToggleButton>
              <ToggleButton value="board" aria-label="board">
                <Icon name="view_kanban" />
              </ToggleButton>
            </ToggleButtonGroup>
          )}
          <Button onClick={() => qc.invalidateQueries({ queryKey: key })} startIcon={<Icon name="refresh" />}>
            {t('common.refresh')}
          </Button>
        </div>
        {board ? (
          <div style={{ padding: 14 }}>
            <Kanban
              ui={ui}
              statuses={statuses}
              rows={list.data?.content ?? []}
              onOpen={(r) => setOpenId(r.id)}
              onMove={(r, to) =>
                r.nextStatuses.includes(to)
                  ? move.mutate({ r, to })
                  : toast('warning', `${statusLabel(locale, r.status)} → ${statusLabel(locale, to)}: not allowed`)
              }
            />
          </div>
        ) : (
          <DataTable
            columns={columns}
            rows={list.data?.content ?? []}
            rowKey={(r) => r.id}
            total={list.data?.totalElements}
            page={page}
            size={size}
            onPage={setPage}
            onSize={setSize}
            sort={sort}
            onSort={(s) => setSort(s.replace('data.', ''))}
            loading={list.isFetching}
            error={list.error}
            onRetry={() => list.refetch()}
            onRowClick={(r) => setOpenId(r.id)}
          />
        )}
      </div>
      <RecordDetail
        ui={ui}
        id={openId}
        onClose={() => setOpenId(null)}
        onEdit={(r) => setForm({ record: r })}
        extraActions={detailActions}
      />
      <FormDialog
        open={!!form}
        title={`${form?.record ? t('common.edit') : t('common.new')} ${ui.singular}`}
        fields={fields}
        defaults={{ ...toDefaults(ui, form?.record), ...(form?.record ? {} : prefill) }}
        onClose={() => setForm(null)}
        onSubmit={async (v) => {
          await save.mutateAsync(v);
        }}
      />
    </div>
  );
}
