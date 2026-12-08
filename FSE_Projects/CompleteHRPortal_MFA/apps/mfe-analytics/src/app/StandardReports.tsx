import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { DataTable, EmptyState, Icon, PageHeader, StatCard, useHttp, useT } from '@hrp/ui-react';
import { toPdf, toXlsx } from './export';

const month = new Date().toISOString().slice(0, 7);
const fy = `${new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1}-${String(
  ((new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1) + 1) % 100
).padStart(2, '0')}`;
interface Rep {
  id: string;
  label: string;
  path: string;
  params?: Record<string, any>;
  group: string;
}
const REPORTS: Rep[] = [
  { id: 'exec', label: 'Executive summary', path: '/api/v1/reports/executive-summary', group: 'Overview' },
  {
    id: 'headcount',
    label: 'Headcount (by department)',
    path: '/api/v1/reports/employees/headcount',
    params: { groupBy: 'department' },
    group: 'Employees',
  },
  {
    id: 'headcount-d',
    label: 'Headcount (by designation)',
    path: '/api/v1/reports/employees/headcount',
    params: { groupBy: 'designation' },
    group: 'Employees',
  },
  {
    id: 'joinexit',
    label: 'Joiners & leavers (year)',
    path: '/api/v1/reports/employees/joining-exit',
    params: { year: new Date().getFullYear() },
    group: 'Employees',
  },
  { id: 'departments', label: 'Departments', path: '/api/v1/reports/departments', group: 'Employees' },
  { id: 'leave', label: 'Leave utilisation', path: '/api/v1/reports/leave', params: { period: 'all' }, group: 'Time' },
  {
    id: 'attendance',
    label: 'Attendance (month)',
    path: '/api/v1/reports/attendance',
    params: { month },
    group: 'Time',
  },
  {
    id: 'timesheets',
    label: 'Timesheets (month)',
    path: '/api/v1/reports/timesheets',
    params: { month },
    group: 'Time',
  },
  { id: 'payroll', label: 'Payroll (month)', path: '/api/v1/reports/payroll', params: { month }, group: 'Finance' },
  {
    id: 'tax',
    label: 'Tax (financial year)',
    path: '/api/v1/reports/tax',
    params: { financialYear: fy },
    group: 'Finance',
  },
  {
    id: 'taxstatus',
    label: 'Tax declaration status',
    path: '/api/v1/tax/reports/status',
    params: { financialYear: fy },
    group: 'Finance',
  },
  { id: 'performance', label: 'Performance (cycle)', path: '/api/v1/reports/performance', group: 'Talent' },
  { id: 'exits', label: 'Exits', path: '/api/v1/reports/exits', group: 'Talent' },
  { id: 'alloc', label: 'Project allocation', path: '/api/v1/reports/project-allocation', group: 'Projects' },
  { id: 'workforce', label: 'Workforce analytics', path: '/api/v1/reports/analytics/workforce', group: 'Overview' },
  {
    id: 'audit',
    label: 'Audit trail (reporting)',
    path: '/api/v1/reports/audit',
    params: { size: 20 },
    group: 'Governance',
  },
];
const flatten = (o: any, p = ''): Record<string, any> =>
  Object.entries(o ?? {}).reduce((a: Record<string, any>, [k, v]) => {
    const key = p ? `${p}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(a, flatten(v, key));
    else a[key] = Array.isArray(v) ? `[${v.length}]` : v;
    return a;
  }, {});
const rowsOf = (d: any): any[] => {
  if (Array.isArray(d)) return d.map((x) => flatten(x));
  if (d?.content) return d.content.map((x: any) => flatten(x));
  if (d?.rows) return d.rows.map((x: any) => flatten(x));
  const arr = Object.values(d ?? {}).find((v) => Array.isArray(v) && v.length && typeof v[0] === 'object');
  return arr ? (arr as any[]).map((x) => flatten(x)) : [flatten(d)];
};

/** Every standard backend report, with parameters, tabular result and export. */
export function StandardReports() {
  const http = useHttp();
  const t = useT();
  const [id, setId] = useState('exec');
  const rep = REPORTS.find((r) => r.id === id)!;
  const [params, setParams] = useState<Record<string, any>>({});
  const q = useQuery({
    queryKey: ['std-report', id, params],
    queryFn: () => http.get<any>(rep.path, { ...rep.params, ...params }),
    retry: false,
  });
  const rows = q.data ? rowsOf(q.data) : [];
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))].slice(0, 10);
  const table = { name: rep.label, columns: cols, rows: rows.map((r) => cols.map((c) => r[c])) };
  return (
    <div className="hrp-page">
      <PageHeader
        title="Standard reports"
        subtitle="Every backend report endpoint, with parameters, results and export."
        actions={
          <>
            <Button
              variant="outlined"
              startIcon={<Icon name="table_view" />}
              disabled={!rows.length}
              onClick={() => toXlsx([table], `${rep.id}.xlsx`)}
            >
              Excel
            </Button>
            <Button
              variant="outlined"
              startIcon={<Icon name="picture_as_pdf" />}
              disabled={!rows.length}
              onClick={() => toPdf(rep.label, [table], `${rep.id}.pdf`)}
            >
              PDF
            </Button>
          </>
        }
      />
      <div className="hrp-card">
        <div className="hrp-row" style={{ flexWrap: 'wrap' }}>
          <TextField
            select
            label="Report"
            value={id}
            onChange={(e) => {
              setId(e.target.value);
              setParams({});
            }}
            sx={{ width: 320 }}
          >
            {REPORTS.map((r) => (
              <MenuItem key={r.id} value={r.id}>
                {r.group} · {r.label}
              </MenuItem>
            ))}
          </TextField>
          {Object.entries({ ...rep.params, ...params }).map(([k, v]) => (
            <TextField
              key={k}
              label={k}
              value={v}
              onChange={(e) => setParams({ ...params, [k]: e.target.value })}
              sx={{ width: 160 }}
            />
          ))}
          {id === 'performance' && (
            <TextField
              label="cycleId"
              value={params.cycleId ?? ''}
              onChange={(e) => setParams({ ...params, cycleId: e.target.value })}
              sx={{ width: 320 }}
            />
          )}
        </div>
      </div>
      {q.isError ? (
        <div className="hrp-card">
          <EmptyState icon="info" title="Report unavailable" hint={(q.error as any)?.message} />
        </div>
      ) : (
        <>
          {q.data && !Array.isArray(q.data) && (
            <div className="hrp-grid cols-4">
              {Object.entries(flatten(q.data))
                .filter(([, v]) => typeof v === 'number')
                .slice(0, 4)
                .map(([k, v]) => (
                  <StatCard key={k} label={k} value={v as number} icon="analytics" loading={q.isLoading} />
                ))}
            </div>
          )}
          <div className="hrp-card flush">
            <DataTable
              rows={rows}
              rowKey={(r: any) => JSON.stringify(r).slice(0, 60) + Math.random()}
              loading={q.isFetching}
              dense
              columns={cols.map((c) => ({ key: c, header: c, render: (r: any) => String(r[c] ?? '').slice(0, 50) }))}
              emptyTitle="No data for these parameters"
            />
          </div>
        </>
      )}
      <p className="hrp-muted">{t('nav.analytics')} · demo data</p>
    </div>
  );
}
