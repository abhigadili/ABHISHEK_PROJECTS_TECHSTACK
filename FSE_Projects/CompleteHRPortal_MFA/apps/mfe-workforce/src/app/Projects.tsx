import { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import LinearProgress from '@mui/material/LinearProgress';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import {
  BarCard,
  CrudPage,
  DataTable,
  FormDialog,
  Icon,
  RecordWorkspace,
  StatCard,
  StatusChip,
  TabbedPage,
  useEmployeeMap,
  useHttp,
  useLocale,
  useToast,
  useUser,
} from '@hrp/ui-react';
import type { CrudConfig } from '@hrp/api-contract';
import { bcp47 } from '@hrp/i18n';
import { fmtDate, fmtMoney, today } from '@hrp/utils';

function Detail({ p, onClose, write }: { p: any; onClose: () => void; write: boolean }) {
  const http = useHttp();
  const toast = useToast();
  const qc = useQueryClient();
  const lc = bcp47(useLocale());
  const emp = useEmployeeMap().data;
  const [tab, setTab] = useState(0);
  const [add, setAdd] = useState(false);
  const [edit, setEdit] = useState<any>(null);
  const al = useQuery({
    queryKey: ['proj-alloc', p.id],
    queryFn: () => http.get<any[]>(`/api/v1/projects/${p.id}/allocations`),
  });
  const hist = useQuery({
    queryKey: ['proj-hist', p.id],
    enabled: tab === 2,
    queryFn: () => http.get<any[]>(`/api/v1/projects/${p.id}/history`),
  });
  const effort = useQuery({
    queryKey: ['proj-effort', p.id],
    enabled: tab === 3,
    queryFn: () =>
      http
        .get<any>(`/api/v1/timesheets/reports/project/${p.id}`, {
          from: new Date(Date.now() - 180 * 864e5).toISOString().slice(0, 10),
          to: today(),
        })
        .catch(() => null),
  });
  const rows = (al.data ?? []).filter((a) => a.status !== 'ENDED');
  const fte = rows.reduce((s, a) => s + Number(a.allocationPercent), 0) / 100;
  const inv = () => qc.invalidateQueries({ queryKey: ['proj-alloc', p.id] });
  return (
    <Dialog open onClose={onClose} maxWidth="lg" fullWidth scroll="paper">
      <DialogTitle>
        <div className="hrp-row">
          <span>
            {p.name}{' '}
            <span className="hrp-muted" style={{ fontSize: 14 }}>
              {p.code}
            </span>
          </span>
          <StatusChip status={p.status} />
        </div>
      </DialogTitle>
      <DialogContent dividers>
        <div className="hrp-grid cols-4" style={{ marginBottom: 12 }}>
          <StatCard label="Team size" value={rows.length} icon="groups" />
          <StatCard label="FTE" value={fte.toFixed(1)} icon="engineering" tone="info" />
          <StatCard label="Budget" value={p.budget ? fmtMoney(p.budget, lc) : '—'} icon="paid" tone="success" />
          <StatCard
            label="Timeline"
            value={`${fmtDate(p.startDate, lc)}`}
            hint={`→ ${p.endDate ? fmtDate(p.endDate, lc) : 'open'}`}
            icon="timeline"
            tone="warning"
          />
        </div>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable">
          <Tab label="Team & allocation" />
          <Tab label="Milestones" />
          <Tab label="History" />
          <Tab label="Effort & timesheets" />
          <Tab label="Billing" />
        </Tabs>
        <div style={{ paddingTop: 12 }}>
          {tab === 0 && (
            <>
              <div className="hrp-row" style={{ marginBottom: 8 }}>
                <span className="hrp-muted">{p.description}</span>
                <span className="hrp-spacer" />
                {write && (
                  <Button variant="contained" startIcon={<Icon name="person_add" />} onClick={() => setAdd(true)}>
                    Allocate employee
                  </Button>
                )}
              </div>
              <DataTable
                rows={rows}
                rowKey={(r: any) => r.id}
                loading={al.isFetching}
                emptyTitle="No team members"
                columns={[
                  {
                    key: 'employeeName',
                    header: 'Employee',
                    render: (r: any) => <strong>{r.employeeName ?? emp?.[r.employeeId]?.fullName}</strong>,
                  },
                  { key: 'role', header: 'Role' },
                  {
                    key: 'allocationPercent',
                    header: 'Allocation',
                    render: (r: any) => (
                      <div style={{ minWidth: 120 }}>
                        <LinearProgress
                          variant="determinate"
                          value={Number(r.allocationPercent)}
                          sx={{ height: 6, borderRadius: 3 }}
                        />
                        <small>{r.allocationPercent}%</small>
                      </div>
                    ),
                  },
                  { key: 'startDate', header: 'From', render: (r: any) => fmtDate(r.startDate, lc) },
                  { key: 'endDate', header: 'To', render: (r: any) => (r.endDate ? fmtDate(r.endDate, lc) : 'open') },
                  {
                    key: 'billable',
                    header: 'Billable',
                    render: (r: any) => (r.billable ? <Icon name="check_circle" color="var(--hrp-success)" /> : '—'),
                  },
                  {
                    key: 'a',
                    header: '',
                    align: 'right',
                    render: (r: any) =>
                      write ? (
                        <>
                          <Button size="small" onClick={() => setEdit(r)}>
                            Edit
                          </Button>
                          <Button
                            size="small"
                            color="error"
                            onClick={async () => {
                              await http.del(`/api/v1/projects/${p.id}/allocations/${r.id}`);
                              toast('success', 'Removed from project');
                              inv();
                            }}
                          >
                            Remove
                          </Button>
                        </>
                      ) : null,
                  },
                ]}
              />
            </>
          )}
          {tab === 1 && (
            <RecordWorkspace
              module="projects-ext"
              collection="milestones"
              hideHeader
              prefill={{ projectId: p.id, projectName: p.name }}
            />
          )}
          {tab === 2 && (
            <DataTable
              dense
              rows={hist.data ?? []}
              rowKey={(r: any) => r.id}
              loading={hist.isFetching}
              columns={[
                { key: 'changedAt', header: 'When', render: (r: any) => fmtDate(r.changedAt ?? r.createdAt, lc) },
                { key: 'changeType', header: 'Change' },
                {
                  key: 'detail',
                  header: 'Detail',
                  render: (r: any) => (r.oldValue ? `${r.oldValue} → ${r.newValue}` : r.detail ?? r.newValue ?? ''),
                },
              ]}
            />
          )}
          {tab === 3 && (
            <BarCard
              title="Effort by employee (last 6 months)"
              data={(effort.data?.byEmployee ?? []).map((e: any) => ({
                name: emp?.[e.employeeId]?.fullName?.split(' ')[0] ?? e.employeeId.slice(0, 6),
                total: e.totalHours,
                billable: e.billableHours,
              }))}
              series={[
                { key: 'total', label: 'Total h' },
                { key: 'billable', label: 'Billable h' },
              ]}
              loading={effort.isLoading}
            />
          )}
          {tab === 4 && (
            <RecordWorkspace module="projects-ext" collection="billing" hideHeader prefill={{ projectName: p.name }} />
          )}
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
      <FormDialog
        open={add}
        title="Allocate employee"
        onClose={() => setAdd(false)}
        defaults={{ role: 'Team member', allocationPercent: 50, startDate: today(), billable: true }}
        fields={[
          { key: 'employeeId', label: 'Employee', type: 'employee', required: true, full: true },
          { key: 'role', label: 'Role', type: 'text', required: true },
          { key: 'allocationPercent', label: 'Allocation %', type: 'number', required: true },
          { key: 'startDate', label: 'Start', type: 'date', required: true },
          { key: 'endDate', label: 'End', type: 'date' },
          { key: 'billable', label: 'Billable', type: 'bool' },
        ]}
        onSubmit={async (v) => {
          const chk = await http
            .get<any>(`/api/v1/projects/${p.id}/allocation-check`, {
              employeeId: v.employeeId,
              percent: v.allocationPercent,
              from: v.startDate,
            })
            .catch(() => null);
          if (chk && chk.allowed === false)
            throw Object.assign(new Error(chk.message ?? 'Employee would be over-allocated'), {
              fieldErrors: { allocationPercent: chk.message ?? 'Over-allocated' },
            });
          await http.post(`/api/v1/projects/${p.id}/allocations`, {
            employeeId: v.employeeId,
            role: v.role,
            allocationPercent: Number(v.allocationPercent),
            startDate: v.startDate,
            endDate: v.endDate || null,
            billable: !!v.billable,
          });
          toast('success', 'Allocated');
          setAdd(false);
          inv();
        }}
      />
      <FormDialog
        open={!!edit}
        title="Edit allocation"
        onClose={() => setEdit(null)}
        defaults={edit ?? {}}
        fields={[
          { key: 'role', label: 'Role', type: 'text', required: true },
          { key: 'allocationPercent', label: 'Allocation %', type: 'number', required: true },
          { key: 'startDate', label: 'Start', type: 'date', required: true },
          { key: 'endDate', label: 'End', type: 'date' },
          { key: 'billable', label: 'Billable', type: 'bool' },
        ]}
        onSubmit={async (v) => {
          await http.put(`/api/v1/projects/${p.id}/allocations/${edit.id}`, {
            employeeId: edit.employeeId,
            role: v.role,
            allocationPercent: Number(v.allocationPercent),
            startDate: v.startDate,
            endDate: v.endDate || null,
            billable: !!v.billable,
          });
          toast('success', 'Updated');
          setEdit(null);
          inv();
        }}
      />
    </Dialog>
  );
}

export function Projects() {
  const http = useHttp();
  const toast = useToast();
  const user = useUser();
  const [sel, setSel] = useState<any>(null);
  const write = !!user?.roles.some((r) => ['HR_ADMIN', 'PROJECT_MANAGER', 'SUPER_ADMIN'].includes(r));
  const canList = !!user?.roles.some((r) =>
    ['HR_ADMIN', 'HR_EXECUTIVE', 'PROJECT_MANAGER', 'FINANCE_ADMIN', 'SUPER_ADMIN'].includes(r)
  );
  const customers = useQuery({
    queryKey: ['p-cust'],
    enabled: write,
    queryFn: () =>
      http
        .get<any>('/api/v1/customers', { size: 200 })
        .then((r) => r.content as any[])
        .catch(() => [] as any[]),
  });
  const mine = useQuery({
    queryKey: ['my-projects'],
    queryFn: () => http.get<any[]>(`/api/v1/projects/employees/${user?.employeeId}`),
    enabled: !canList && !!user?.employeeId,
  });
  const cust = (customers.data ?? []).map((c) => ({ value: c.id, label: c.name }));
  const cfg = useMemo<CrudConfig>(
    () => ({
      title: 'Projects',
      subtitle: 'Projects, teams, allocation, milestones, effort and billing.',
      singular: 'Project',
      canWrite: write,
      list: { path: '/api/v1/projects', paged: true },
      columns: [
        { key: 'code', header: 'Code' },
        { key: 'name', header: 'Project' },
        { key: 'customer', header: 'Customer', value: (p) => cust.find((c) => c.value === p.customerId)?.label ?? '' },
        { key: 'startDate', header: 'Start', type: 'date' },
        { key: 'endDate', header: 'End', type: 'date' },
        { key: 'budget', header: 'Budget', type: 'money' },
        { key: 'status', header: 'Status', type: 'status' },
      ],
      fields: [
        { key: 'code', label: 'Code', type: 'text', required: true },
        { key: 'name', label: 'Project name', type: 'text', required: true },
        { key: 'customerId', label: 'Customer', type: 'select', choices: cust, required: true },
        { key: 'projectManagerId', label: 'Project manager', type: 'employee', required: true },
        { key: 'startDate', label: 'Start date', type: 'date', required: true },
        { key: 'endDate', label: 'End date', type: 'date' },
        { key: 'budget', label: 'Budget', type: 'money' },
        {
          key: 'billingModel',
          label: 'Billing model',
          type: 'select',
          options: ['TIME_AND_MATERIAL', 'FIXED_PRICE', 'RETAINER', 'NON_BILLABLE'],
        },
        { key: 'billingRate', label: 'Billing rate', type: 'money' },
        { key: 'description', label: 'Description', type: 'textarea', full: true },
      ],
      toPayload: (v, row) => {
        const b: any = {
          ...v,
          currency: 'INR',
          budget: v.budget === '' ? null : v.budget,
          billingRate: v.billingRate === '' ? null : v.billingRate,
          endDate: v.endDate || null,
        };
        return row
          ? {
              name: b.name,
              description: b.description,
              endDate: b.endDate,
              budget: b.budget,
              billingModel: b.billingModel || null,
              billingRate: b.billingRate,
            }
          : b;
      },
      create: { path: '/api/v1/projects' },
      update: { path: (r) => `/api/v1/projects/${r.id}` },
      rowActions: [
        {
          label: 'Open project',
          icon: 'open_in_new',
          run: async (r) => {
            setSel(r);
          },
        },
        ...['ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED'].map((s) => ({
          label: `Mark ${s.toLowerCase().replace('_', ' ')}`,
          icon: 'flag',
          show: (r: any) => r.status !== s,
          run: async (r: any) => {
            await http.patch(`/api/v1/projects/${r.id}/status`, { status: s });
            return `Project ${s.toLowerCase()}`;
          },
        })),
      ],
    }),
    [write, cust, http]
  );
  void toast;
  return (
    <>
      {canList ? (
        <CrudPage config={cfg} />
      ) : (
        <div className="hrp-page">
          <div className="hrp-card flush">
            <div style={{ padding: '16px 20px 0' }}>
              <h2>My projects</h2>
            </div>
            <DataTable
              rows={mine.data ?? []}
              rowKey={(r: any) => r.projectId + r.startDate}
              loading={mine.isFetching}
              emptyTitle="Not allocated to a project"
              columns={[
                { key: 'projectCode', header: 'Code' },
                { key: 'projectName', header: 'Project' },
                { key: 'role', header: 'My role' },
                { key: 'allocationPercent', header: 'Allocation', render: (r: any) => `${r.allocationPercent}%` },
                { key: 'projectStatus', header: 'Status', render: (r: any) => <StatusChip status={r.projectStatus} /> },
              ]}
            />
          </div>
        </div>
      )}
      {sel && <Detail p={sel} write={write} onClose={() => setSel(null)} />}
    </>
  );
}
