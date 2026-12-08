import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import type { CrudConfig, CrudRowAction, FieldDef } from '@hrp/api-contract';
import { bcp47 } from '@hrp/i18n';
import { debounce, fmtDate, fmtMoney } from '@hrp/utils';
import { useHttp, useLocale, useT, useToast } from '../host';
import { ConfirmDialog, Icon, PageHeader, StatusChip } from './basics';
import { DataTable, type Column } from './DataTable';
import { FormDialog } from './Fields';

/** Config-driven list/create/edit/delete page for a typed REST resource. */
export function CrudPage<T extends Record<string, any>>({
  config,
  extraActions,
}: {
  config: CrudConfig<T>;
  extraActions?: React.ReactNode;
}) {
  const http = useHttp();
  const t = useT();
  const toast = useToast();
  const qc = useQueryClient();
  const lc = bcp47(useLocale());
  const idKey = config.idKey ?? 'id';
  const [sp] = useSearchParams();
  const urlQ = sp.get('q') ?? '';
  const [q, setQ] = useState(urlQ);
  const [qLive, setQLive] = useState(urlQ);
  useEffect(() => {
    setQ(urlQ);
    setQLive(urlQ);
    setPage(0);
  }, [urlQ]); // global search navigates here with ?q=
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [form, setForm] = useState<{ row?: T } | null>(null);
  const [del, setDel] = useState<T | null>(null);
  const [menu, setMenu] = useState<{ el: HTMLElement; row: T } | null>(null);
  const [confirmAct, setConfirmAct] = useState<{ a: CrudRowAction<T>; row: T } | null>(null);
  const setQD = useMemo(
    () =>
      debounce((v: string) => {
        setQ(v);
        setPage(0);
      }, 350),
    []
  );
  const key = ['crud', config.list.path, JSON.stringify(config.list.query ?? {})];
  const list = useQuery({
    queryKey: [...key, config.list.paged ? { q, page, size } : 'all'],
    queryFn: async () => {
      const r: any = await http.get(config.list.path, {
        ...config.list.query,
        ...(config.list.paged ? { page, size, [config.list.searchParam ?? 'q']: q } : {}),
      });
      return Array.isArray(r)
        ? { content: r as T[], total: r.length }
        : { content: (r.content ?? []) as T[], total: r.totalElements ?? (r.content ?? []).length };
    },
    placeholderData: (p) => p,
  });
  const rows = useMemo(() => {
    const all = list.data?.content ?? [];
    if (config.list.paged || !q) return all;
    const ql = q.toLowerCase();
    return all.filter((r) => JSON.stringify(r).toLowerCase().includes(ql));
  }, [list.data, q, config.list.paged]);
  const shown = config.list.paged ? rows : rows.slice(page * size, page * size + size);
  const save = useMutation({
    mutationFn: async (v: Record<string, any>) => {
      const row = form?.row;
      const body = config.toPayload ? config.toPayload(v, row) : v;
      if (row)
        return config.update!.method === 'PATCH'
          ? http.patch(config.update!.path(row), body)
          : http.put(config.update!.path(row), body);
      return http.post(config.create!.path, body);
    },
    onSuccess: () => {
      toast('success', form?.row ? t('toast.updated') : t('toast.created'));
      setForm(null);
      qc.invalidateQueries({ queryKey: ['crud'] });
    },
  });
  const remove = useMutation({
    mutationFn: (row: T) => http.del(config.remove!.path(row)),
    onSuccess: () => {
      toast('success', t('toast.deleted'));
      setDel(null);
      qc.invalidateQueries({ queryKey: ['crud'] });
    },
    onError: (e: any) => toast('error', e.message),
  });
  const write = config.canWrite !== false;
  const fmt = (c: CrudConfig<T>['columns'][number], r: T) => {
    const v = c.value ? c.value(r) : r[c.key];
    if (v === null || v === undefined || v === '') return <span className="hrp-muted">—</span>;
    switch (c.type) {
      case 'status':
        return <StatusChip status={String(v)} />;
      case 'bool':
        return v ? <Icon name="check_circle" color="var(--hrp-success)" /> : <span className="hrp-muted">—</span>;
      case 'money':
        return fmtMoney(v as number, lc);
      case 'date':
        return fmtDate(String(v), lc);
      default:
        return String(v);
    }
  };
  const actions = config.rowActions ?? [];
  const columns: Column<T>[] = [
    ...config.columns.map((c) => ({ key: c.key, header: c.header, render: (r: T) => fmt(c, r) } as Column<T>)),
    ...((write && (config.update || config.remove)) || actions.length
      ? [
          {
            key: '_',
            header: '',
            width: 56,
            align: 'right' as const,
            render: (r: T) => (
              <IconButton
                aria-label="actions"
                onClick={(e) => {
                  e.stopPropagation();
                  setMenu({ el: e.currentTarget, row: r });
                }}
              >
                <Icon name="more_vert" />
              </IconButton>
            ),
          } as Column<T>,
        ]
      : []),
  ];
  const fields: FieldDef[] = config.fields;
  return (
    <div className={config.hideHeader ? undefined : 'hrp-page'}>
      {!config.hideHeader && (
        <PageHeader
          title={config.title}
          subtitle={config.subtitle}
          actions={
            <>
              {extraActions}
              {write && config.create && (
                <Button variant="contained" startIcon={<Icon name="add" />} onClick={() => setForm({})}>
                  {t('common.new')} {config.singular}
                </Button>
              )}
            </>
          }
        />
      )}
      <div className="hrp-card flush">
        <div className="hrp-row" style={{ padding: 14, flexWrap: 'wrap' }}>
          <TextField
            value={qLive}
            onChange={(e) => {
              setQLive(e.target.value);
              setQD(e.target.value);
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
          <span className="hrp-spacer" />
          {config.hideHeader && extraActions}
          {config.hideHeader && write && config.create && (
            <Button variant="contained" startIcon={<Icon name="add" />} onClick={() => setForm({})}>
              {t('common.new')} {config.singular}
            </Button>
          )}
          <Button onClick={() => qc.invalidateQueries({ queryKey: ['crud'] })} startIcon={<Icon name="refresh" />}>
            {t('common.refresh')}
          </Button>
        </div>
        <DataTable
          columns={columns}
          rows={shown}
          rowKey={(r) => String(r[idKey])}
          total={config.list.paged ? list.data?.total : rows.length}
          page={page}
          size={size}
          onPage={setPage}
          onSize={setSize}
          loading={list.isFetching}
          error={list.error}
          onRetry={() => list.refetch()}
          emptyHint={config.emptyHint}
          onRowClick={write && config.update ? (r) => setForm({ row: r }) : undefined}
        />
      </div>
      <Menu anchorEl={menu?.el} open={!!menu} onClose={() => setMenu(null)}>
        {write && config.update && menu && (
          <MenuItem
            onClick={() => {
              setForm({ row: menu.row });
              setMenu(null);
            }}
          >
            <ListItemIcon>
              <Icon name="edit" />
            </ListItemIcon>
            {t('common.edit')}
          </MenuItem>
        )}
        {menu &&
          actions
            .filter((a) => !a.show || a.show(menu.row))
            .map((a) => (
              <MenuItem
                key={a.label}
                onClick={async () => {
                  const row = menu.row;
                  setMenu(null);
                  if (a.confirm) {
                    setConfirmAct({ a, row });
                    return;
                  }
                  try {
                    const m = await a.run(row);
                    toast('success', m || t('toast.updated'));
                    qc.invalidateQueries({ queryKey: ['crud'] });
                  } catch (e: any) {
                    toast('error', e.message);
                  }
                }}
              >
                <ListItemIcon>
                  <Icon name={a.icon ?? 'bolt'} />
                </ListItemIcon>
                {a.label}
              </MenuItem>
            ))}
        {write && config.remove && menu && (
          <MenuItem
            onClick={() => {
              setDel(menu.row);
              setMenu(null);
            }}
            sx={{ color: 'error.main' }}
          >
            <ListItemIcon>
              <Icon name="delete_outline" color="var(--hrp-danger)" />
            </ListItemIcon>
            {t('common.delete')}
          </MenuItem>
        )}
      </Menu>
      <FormDialog
        open={!!form}
        title={`${form?.row ? t('common.edit') : t('common.new')} ${config.singular}`}
        fields={fields}
        defaults={form?.row ? (config.toForm ? config.toForm(form.row) : (form.row as any)) : {}}
        onClose={() => setForm(null)}
        onSubmit={async (v) => {
          try {
            await save.mutateAsync(v);
          } catch (e: any) {
            if (!e.fieldErrors) toast('error', e.message);
            throw e;
          }
        }}
      />
      <ConfirmDialog
        open={!!del}
        danger
        onClose={() => setDel(null)}
        onConfirm={async () => {
          await remove.mutateAsync(del!);
        }}
        confirmLabel={t('common.delete')}
      />
      <ConfirmDialog
        open={!!confirmAct}
        title={confirmAct?.a.label}
        text={confirmAct?.a.confirm}
        onClose={() => setConfirmAct(null)}
        onConfirm={async () => {
          const c = confirmAct!;
          setConfirmAct(null);
          try {
            const m = await c.a.run(c.row);
            toast('success', m || t('toast.updated'));
            qc.invalidateQueries({ queryKey: ['crud'] });
          } catch (e: any) {
            toast('error', e.message);
          }
        }}
      />
    </div>
  );
}
