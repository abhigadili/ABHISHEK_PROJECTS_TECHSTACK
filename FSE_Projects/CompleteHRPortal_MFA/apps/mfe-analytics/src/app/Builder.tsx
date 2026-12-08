import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Autocomplete from '@mui/material/Autocomplete';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import {
  BarCard,
  DataTable,
  EmptyState,
  FormDialog,
  Icon,
  RecordWorkspace,
  TabbedPage,
  useHttp,
  useToast,
} from '@hrp/ui-react';
import { recordsApi } from '@hrp/api-contract';
import { today } from '@hrp/utils';
import { toCsv, toPdf, toXlsx } from './export';

type Fetcher = () => Promise<Record<string, any>[]>;
const flatten = (o: any, p = ''): Record<string, any> =>
  Object.entries(o ?? {}).reduce((a: Record<string, any>, [k, v]) => {
    const key = p ? `${p}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(a, flatten(v, key));
    else a[key] = Array.isArray(v) ? v.join('; ') : v;
    return a;
  }, {});

function useDatasets() {
  const http = useHttp();
  const paged =
    (path: string, q: Record<string, any> = {}): Fetcher =>
    async () => {
      const out: any[] = [];
      for (let p = 0; p < 20; p++) {
        const r = await http.get<any>(path, { ...q, page: p, size: 100 });
        if (Array.isArray(r)) return r.map((x) => flatten(x));
        out.push(...r.content);
        if (r.last) break;
      }
      return out.map((x) => flatten(x));
    };
  const rec =
    (m: string, c: string): Fetcher =>
    async () => {
      const out: any[] = [];
      for (let p = 0; p < 20; p++) {
        const r = await recordsApi(http, m).list(c, { page: p, size: 100 });
        out.push(...r.content);
        if (r.last) break;
      }
      return out.map((x) => flatten({ ...x, data: x.data }));
    };
  const m = new Date().toISOString().slice(0, 7);
  const ds: Record<string, Fetcher> = {
    Employees: paged('/api/v1/employees'),
    Projects: paged('/api/v1/projects'),
    Customers: paged('/api/v1/customers'),
    'Payroll runs': paged('/api/v1/payroll/runs'),
    'Attendance (current month, team)': async () =>
      (await http.get<any[]>('/api/v1/attendance/team/report', { month: m })).map((x) => flatten(x)),
    'Leave calendar (current month)': async () =>
      (await http.get<any[]>('/api/v1/leaves/calendar/team', { from: `${m}-01`, to: `${m}-28` })).map((x) =>
        flatten(x)
      ),
    'Project allocation': async () =>
      (await http.get<any[]>('/api/v1/reports/project-allocation')).map((x) => flatten(x)),
    Candidates: rec('recruitment', 'candidates'),
    Requisitions: rec('recruitment', 'requisitions'),
    'Expense claims': rec('expenses', 'claims'),
    'Helpdesk tickets': rec('helpdesk', 'tickets'),
    'Course enrolments': rec('learning', 'enrollments'),
    Certifications: rec('learning', 'certifications'),
    'Survey responses': rec('engagement', 'survey-responses'),
    'Assets inventory': rec('assets', 'inventory'),
  };
  return ds;
}

function Builder1() {
  const toast = useToast();
  const qc = useQueryClient();
  const http = useHttp();
  const ds = useDatasets();
  const [name, setName] = useState('Employees');
  const [cols, setCols] = useState<string[]>([]);
  const [filter, setFilter] = useState('');
  const [groupBy, setGroupBy] = useState('');
  const [save, setSave] = useState(false);
  const data = useQuery({ queryKey: ['rb', name], queryFn: ds[name], retry: false });
  const all = useMemo(
    () =>
      [...new Set((data.data ?? []).flatMap((r) => Object.keys(r)))].filter(
        (k) => !['version', 'id', 'createdBy'].includes(k)
      ),
    [data.data]
  );
  const shownCols = cols.length ? cols.filter((c) => all.includes(c)) : all.slice(0, 8);
  const rows = (data.data ?? []).filter(
    (r) => !filter || JSON.stringify(r).toLowerCase().includes(filter.toLowerCase())
  );
  const grouped = useMemo(() => {
    if (!groupBy) return [];
    const m: Record<string, number> = {};
    rows.forEach((r) => {
      const k = String(r[groupBy] ?? '—');
      m[k] = (m[k] ?? 0) + 1;
    });
    return Object.entries(m).map(([n, count]) => ({ name: n, count }));
  }, [rows, groupBy]);
  const table = { name, columns: shownCols, rows: rows.map((r) => shownCols.map((c) => r[c])) };
  const saved = useQuery({
    queryKey: ['rb-saved'],
    queryFn: () =>
      recordsApi(http, 'config')
        .list('report-definitions', { size: 50 })
        .catch(() => ({ content: [] as any[] })),
  });
  const sv = useMutation({
    mutationFn: (title: string) =>
      recordsApi(http, 'config').create('report-definitions', {
        title,
        category: name.toUpperCase().split(' ')[0],
        data: { dataset: name, columns: shownCols, filters: JSON.stringify({ text: filter, groupBy }) },
      }),
    onSuccess: () => {
      toast('success', 'Report saved');
      setSave(false);
      qc.invalidateQueries({ queryKey: ['rb-saved'] });
    },
  });
  return (
    <div className="hrp-page">
      <div className="hrp-card">
        <div className="hrp-row" style={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <TextField
            select
            label="Dataset"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setCols([]);
              setGroupBy('');
            }}
            sx={{ width: 260 }}
          >
            {Object.keys(ds).map((k) => (
              <MenuItem key={k} value={k}>
                {k}
              </MenuItem>
            ))}
          </TextField>
          <Autocomplete
            multiple
            options={all}
            value={shownCols}
            onChange={(_, v) => setCols(v)}
            sx={{ flex: 1, minWidth: 320 }}
            renderInput={(p) => <TextField {...p} label="Columns" />}
          />
          <TextField
            label="Filter (any text)"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            sx={{ width: 200 }}
          />
          <TextField
            select
            label="Group by (count)"
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value)}
            sx={{ width: 200 }}
            InputLabelProps={{ shrink: true }}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="">—</MenuItem>
            {all.map((k) => (
              <MenuItem key={k} value={k}>
                {k}
              </MenuItem>
            ))}
          </TextField>
        </div>
        <div className="hrp-actions" style={{ marginTop: 12 }}>
          <Button
            variant="contained"
            startIcon={<Icon name="table_view" />}
            onClick={() => toXlsx([table], `${name}-${today()}.xlsx`)}
            disabled={!rows.length}
          >
            Excel
          </Button>
          <Button variant="outlined" onClick={() => toCsv(table, `${name}-${today()}.csv`)} disabled={!rows.length}>
            CSV
          </Button>
          <Button
            variant="outlined"
            startIcon={<Icon name="picture_as_pdf" />}
            onClick={() => toPdf(name, [table], `${name}.pdf`)}
            disabled={!rows.length}
          >
            PDF
          </Button>
          <span className="hrp-spacer" />
          <Button startIcon={<Icon name="save" />} onClick={() => setSave(true)}>
            Save report definition
          </Button>
          <span className="hrp-muted">{rows.length} rows</span>
        </div>
      </div>
      {grouped.length > 0 && <BarCard title={`Count by ${groupBy}`} data={grouped} series={[{ key: 'count' }]} />}
      <div className="hrp-card flush">
        {data.isError ? (
          <EmptyState icon="lock" title="Dataset unavailable" hint="You may not have access to this dataset." />
        ) : (
          <DataTable
            rows={rows.slice(0, 200)}
            rowKey={(r: any) => JSON.stringify(r).slice(0, 80) + Math.random()}
            loading={data.isFetching}
            dense
            columns={shownCols.map((c) => ({ key: c, header: c, render: (r: any) => String(r[c] ?? '').slice(0, 60) }))}
          />
        )}
        {rows.length > 200 && (
          <div className="hrp-muted" style={{ padding: 12 }}>
            Showing the first 200 of {rows.length} rows — exports include everything.
          </div>
        )}
      </div>
      {(saved.data?.content ?? []).length > 0 && (
        <div className="hrp-card">
          <h2>Saved reports</h2>
          <div className="hrp-actions">
            {saved.data!.content.map((s: any) => (
              <Button
                key={s.id}
                variant="outlined"
                onClick={() => {
                  setName(s.data.dataset);
                  setCols(s.data.columns ?? []);
                  try {
                    const f = JSON.parse(s.data.filters ?? '{}');
                    setFilter(f.text ?? '');
                    setGroupBy(f.groupBy ?? '');
                  } catch {
                    /* ignore */
                  }
                }}
              >
                {s.title}
              </Button>
            ))}
          </div>
        </div>
      )}
      <FormDialog
        open={save}
        title="Save report definition"
        onClose={() => setSave(false)}
        fields={[{ key: 'title', label: 'Report name', type: 'text', required: true, full: true }]}
        onSubmit={async (v) => {
          await sv.mutateAsync(String(v.title));
        }}
      />
    </div>
  );
}

export function Builder() {
  return (
    <TabbedPage
      title="Report builder"
      subtitle="Build custom reports from any dataset, export them, save definitions and schedule delivery."
      tabs={[
        { id: 'build', label: 'Build & export', element: <Builder1 /> },
        {
          id: 'saved',
          label: 'Saved reports',
          element: <RecordWorkspace module="config" collection="report-definitions" hideHeader />,
        },
        {
          id: 'scheduled',
          label: 'Scheduled reports',
          element: (
            <>
              <div className="hrp-page" style={{ paddingBottom: 0 }}>
                <div className="hrp-card hrp-muted">
                  <Icon name="info" size={16} /> Schedules are stored per user. Automatic e-mail delivery needs the mail
                  scheduler — until it is enabled, use <strong>Build & export</strong> to run any saved report on
                  demand.
                </div>
              </div>
              <RecordWorkspace module="config" collection="scheduled-reports" hideHeader />
            </>
          ),
        },
      ]}
    />
  );
}
