import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import {
  CrudPage,
  DataTable,
  DonutCard,
  EmptyState,
  FormDialog,
  Icon,
  StatCard,
  StatusChip,
  TabbedPage,
  useHttp,
  useLocale,
  useToast,
  useUser,
} from '@hrp/ui-react';
import type { CrudConfig } from '@hrp/api-contract';
import { bcp47 } from '@hrp/i18n';
import { fmtDate, fmtMoney, today } from '@hrp/utils';
import { letterPdf } from './letters';

const HR = ['HR_ADMIN', 'SUPER_ADMIN'];
const KINDS = [
  'KNOWLEDGE_TRANSFER',
  'PROJECT_HANDOVER',
  'ASSET_RETURN',
  'LAPTOP_RETURN',
  'ACCESS_REVOCATION',
  'DEPARTMENT_CLEARANCE',
  'FINANCE_CLEARANCE',
  'HR_CLEARANCE',
];

function Detail({ r, onClose, staff }: { r: any; onClose: () => void; staff: boolean }) {
  const http = useHttp();
  const toast = useToast();
  const qc = useQueryClient();
  const lc = bcp47(useLocale());
  const base = `/api/v1/exit/resignations/${r.id}`;
  const tasks = useQuery({ queryKey: ['exit', 'tasks', r.id], queryFn: () => http.get<any[]>(`${base}/tasks`) });
  const itv = useQuery({
    queryKey: ['exit', 'itv', r.id],
    queryFn: () => http.get<any>(`${base}/interview`),
    retry: false,
  });
  const setl = useQuery({
    queryKey: ['exit', 'settlement', r.id],
    queryFn: () => http.get<any>(`${base}/settlement`),
    retry: false,
  });
  const hist = useQuery({
    queryKey: ['exit', 'history', r.id],
    queryFn: () => http.get<any[]>(`/api/v1/exit/resignations/${r.id}/history`),
    retry: false,
  });
  const form = useQuery({ queryKey: ['exit', 'form'], queryFn: () => http.get<any>('/api/v1/exit/interview-form') });
  const [dlg, setDlg] = useState<string | null>(null);
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['exit'] });
  };
  const act = useMutation({
    mutationFn: async (f: () => Promise<unknown>) => f(),
    onSuccess: () => {
      toast('success', 'Done');
      refresh();
    },
    onError: (e: any) => toast('error', e.message),
  });
  const status = r.status;
  const letters = () =>
    letterPdf(
      'Relieving Letter',
      [
        `This is to certify that ${
          r.employeeName
        } has been relieved from the services of Acme Technologies with effect from ${
          r.confirmedLastWorkingDay ?? r.requestedLastWorkingDay
        }.`,
        'All dues have been settled as per company policy. We wish them success in their future endeavours.',
        'Sincerely,\nHuman Resources',
      ],
      `relieving-${r.employeeName}.pdf`
    );
  const exp = () =>
    letterPdf(
      'Experience Letter',
      [
        `This is to certify that ${r.employeeName} was employed with Acme Technologies from ${r.joiningDate} to ${
          r.confirmedLastWorkingDay ?? r.requestedLastWorkingDay
        }.`,
        'During this period their conduct and performance were found satisfactory.',
        'Sincerely,\nHuman Resources',
      ],
      `experience-${r.employeeName}.pdf`
    );
  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle>
        {r.employeeName} — exit <StatusChip status={status} />
      </DialogTitle>
      <DialogContent dividers>
        <div className="hrp-grid cols-3" style={{ marginBottom: 16 }}>
          <StatCard label="Requested last day" value={fmtDate(r.requestedLastWorkingDay, lc)} icon="event" />
          <StatCard
            label="Confirmed last day"
            value={r.confirmedLastWorkingDay ? fmtDate(r.confirmedLastWorkingDay, lc) : '—'}
            icon="event_available"
            tone="info"
          />
          <StatCard
            label="Notice (days)"
            value={r.noticePeriodDays}
            hint={`waived ${r.waiverDays ?? 0} · shortfall ${r.noticeShortfallDays ?? 0}`}
            icon="hourglass_top"
            tone="warning"
          />
        </div>
        <p>
          <strong>Reason:</strong> {r.reason || '—'}{' '}
          {r.managerComment && (
            <>
              <br />
              <strong>Manager:</strong> {r.managerComment}
            </>
          )}{' '}
          {r.hrComment && (
            <>
              <br />
              <strong>HR:</strong> {r.hrComment}
            </>
          )}
        </p>
        {(hist.data ?? []).length > 0 && (
          <>
            <h3>Timeline</h3>
            <div className="hrp-muted" style={{ fontSize: 13 }}>
              {(hist.data ?? [])
                .map((h: any) => `${fmtDate(h.createdAt, lc)} · ${h.action ?? h.status}`)
                .join('   →   ')}
            </div>
          </>
        )}
        <h3>Handover & clearance checklist</h3>
        <DataTable
          dense
          rows={tasks.data ?? []}
          rowKey={(t: any) => t.id}
          loading={tasks.isFetching}
          emptyTitle="No tasks yet"
          emptyHint="HR creates the knowledge-transfer, asset return and clearance tasks."
          columns={[
            {
              key: 'kind',
              header: 'Type',
              render: (t: any) => <span className="hrp-chip primary">{String(t.kind).replace(/_/g, ' ')}</span>,
            },
            { key: 'title', header: 'Task' },
            { key: 'dueDate', header: 'Due', render: (t: any) => fmtDate(t.dueDate, lc) },
            { key: 'status', header: 'Status', render: (t: any) => <StatusChip status={t.status} /> },
            {
              key: 'a',
              header: '',
              align: 'right',
              render: (t: any) =>
                staff && t.status === 'PENDING' ? (
                  <Button
                    size="small"
                    onClick={() =>
                      act.mutate(() =>
                        http.post(`/api/v1/exit/tasks/${t.id}/complete`, {
                          remarks: 'Completed',
                          assetCondition: t.kind.includes('RETURN') ? 'GOOD' : null,
                        })
                      )
                    }
                  >
                    Mark done
                  </Button>
                ) : null,
            },
          ]}
        />
        {staff &&
          ['HR_CONFIRMED', 'CLEARED', 'INTERVIEW_DONE', 'SETTLEMENT_PENDING', 'MANAGER_APPROVED'].includes(status) && (
            <Button sx={{ mt: 1 }} startIcon={<Icon name="add" />} onClick={() => setDlg('task')}>
              Add task
            </Button>
          )}
        <h3>Exit interview</h3>
        {itv.data ? (
          <div>
            <StatusChip status={itv.data.status} />{' '}
            {itv.data.scheduledAt && <span className="hrp-muted">scheduled {fmtDate(itv.data.scheduledAt, lc)}</span>}{' '}
            {itv.data.feedbackSummary && <p>{itv.data.feedbackSummary}</p>}{' '}
            {itv.data.wouldRecommend !== null && itv.data.status === 'COMPLETED' && (
              <p className="hrp-muted">Would recommend the company: {itv.data.wouldRecommend ? 'Yes' : 'No'}</p>
            )}
          </div>
        ) : (
          <span className="hrp-muted">Not scheduled yet.</span>
        )}
        <div className="hrp-actions" style={{ marginTop: 8 }}>
          {staff && !itv.data && ['HR_CONFIRMED', 'CLEARED'].includes(status) && (
            <Button variant="outlined" onClick={() => setDlg('schedule')}>
              Schedule exit interview
            </Button>
          )}
          {staff && itv.data?.status === 'SCHEDULED' && (
            <Button variant="outlined" onClick={() => setDlg('interview')}>
              Record exit interview
            </Button>
          )}
        </div>
        <h3>Full & final settlement</h3>
        {setl.data ? (
          <div>
            <table className="hrp-table">
              <tbody>
                {(setl.data.lines ?? []).map((l: any) => (
                  <tr key={l.code}>
                    <td>{l.description}</td>
                    <td style={{ textAlign: 'right', color: l.type === 'DEDUCTION' ? 'var(--hrp-danger)' : undefined }}>
                      {l.type === 'DEDUCTION' ? '− ' : ''}
                      {fmtMoney(l.amount, lc)}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td>
                    <strong>Net payable</strong>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <strong>{fmtMoney(setl.data.netPayable, lc)}</strong>
                  </td>
                </tr>
              </tbody>
            </table>
            <StatusChip status={setl.data.status} />
            {setl.data.paymentReference && <span className="hrp-muted"> ref {setl.data.paymentReference}</span>}
          </div>
        ) : (
          <span className="hrp-muted">
            Not calculated yet (demo calculation from salary, leave encashment and notice shortfall).
          </span>
        )}
        <div className="hrp-actions" style={{ marginTop: 8 }}>
          {staff && ['INTERVIEW_DONE', 'SETTLEMENT_PENDING', 'CLEARED', 'HR_CONFIRMED'].includes(status) && (
            <Button variant="outlined" onClick={() => act.mutate(() => http.post(`${base}/settlement/calculate`))}>
              Calculate settlement
            </Button>
          )}
          {staff && setl.data?.status === 'CALCULATED' && (
            <Button variant="outlined" onClick={() => setDlg('pay')}>
              Process payment
            </Button>
          )}
        </div>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, flexWrap: 'wrap', gap: 1 }}>
        {status === 'COMPLETED' && staff && (
          <>
            <Button onClick={letters} startIcon={<Icon name="picture_as_pdf" />}>
              Relieving letter
            </Button>
            <Button onClick={exp} startIcon={<Icon name="picture_as_pdf" />}>
              Experience letter
            </Button>
          </>
        )}
        {staff && status === 'MANAGER_APPROVED' && (
          <Button variant="contained" onClick={() => setDlg('confirm')}>
            Confirm last working day
          </Button>
        )}
        {staff &&
          ['SETTLEMENT_PENDING', 'INTERVIEW_DONE', 'CLEARED'].includes(status) &&
          setl.data?.status === 'PAID' && (
            <Button variant="contained" color="success" onClick={() => act.mutate(() => http.post(`${base}/complete`))}>
              Complete exit
            </Button>
          )}
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
      <FormDialog
        open={dlg === 'confirm'}
        title="Confirm last working day"
        onClose={() => setDlg(null)}
        defaults={{ confirmedLastWorkingDay: r.requestedLastWorkingDay, waiverDays: 0 }}
        fields={[
          { key: 'confirmedLastWorkingDay', label: 'Last working day', type: 'date', required: true },
          { key: 'waiverDays', label: 'Notice waiver (days)', type: 'number' },
          { key: 'comment', label: 'Comment', type: 'textarea', full: true },
        ]}
        onSubmit={async (v) => {
          await http.post(`${base}/confirm`, {
            confirmedLastWorkingDay: v.confirmedLastWorkingDay,
            waiverDays: Number(v.waiverDays || 0),
            comment: v.comment || null,
          });
          toast('success', 'Confirmed');
          setDlg(null);
          refresh();
        }}
      />
      <FormDialog
        open={dlg === 'task'}
        title="Add exit task"
        onClose={() => setDlg(null)}
        defaults={{ dueDate: today() }}
        fields={[
          { key: 'kind', label: 'Type', type: 'select', options: KINDS, required: true },
          { key: 'title', label: 'Title', type: 'text', required: true },
          { key: 'dueDate', label: 'Due', type: 'date' },
          { key: 'department', label: 'Department', type: 'text' },
          { key: 'assetTag', label: 'Asset tag', type: 'text' },
          { key: 'systemName', label: 'System (access revocation)', type: 'text' },
          { key: 'transfereeEmployeeId', label: 'Transferee (KT)', type: 'employee' },
        ]}
        onSubmit={async (v) => {
          await http.post(`${base}/tasks`, {
            kind: v.kind,
            title: v.title,
            dueDate: v.dueDate || null,
            department: v.department || null,
            assetTag: v.assetTag || null,
            systemName: v.systemName || null,
            transfereeEmployeeId: v.transfereeEmployeeId || null,
          });
          toast('success', 'Task added');
          setDlg(null);
          refresh();
        }}
      />
      <FormDialog
        open={dlg === 'schedule'}
        title="Schedule exit interview"
        onClose={() => setDlg(null)}
        fields={[{ key: 'scheduledAt', label: 'Date & time', type: 'datetime', required: true }]}
        onSubmit={async (v) => {
          await http.put(`${base}/interview/schedule`, { scheduledAt: new Date(String(v.scheduledAt)).toISOString() });
          toast('success', 'Interview scheduled');
          setDlg(null);
          refresh();
        }}
      />
      <FormDialog
        open={dlg === 'interview'}
        title="Exit interview feedback"
        onClose={() => setDlg(null)}
        defaults={{ wouldRecommend: true }}
        fields={[
          ...(form.data?.questions ?? []).map((q: any, i: number) => ({
            key: `q${i}`,
            label: q.text ?? q.question ?? `Question ${i + 1}`,
            type: 'textarea' as const,
            full: true,
          })),
          { key: 'feedbackSummary', label: 'Summary & HR comments', type: 'richtext' as const, required: true },
          { key: 'wouldRecommend', label: 'Would recommend the company', type: 'bool' as const },
        ]}
        onSubmit={async (v) => {
          const answers: Record<string, string> = {};
          (form.data?.questions ?? []).forEach((q: any, i: number) => {
            answers[q.id ?? `q${i}`] = String(v[`q${i}`] ?? '');
          });
          await http.post(`${base}/interview/complete`, {
            answers,
            feedbackSummary: String(v.feedbackSummary)
              .replace(/<[^>]+>/g, ' ')
              .trim(),
            wouldRecommend: !!v.wouldRecommend,
          });
          toast('success', 'Interview recorded');
          setDlg(null);
          refresh();
        }}
      />
      <FormDialog
        open={dlg === 'pay'}
        title="Process settlement payment"
        onClose={() => setDlg(null)}
        fields={[{ key: 'paymentReference', label: 'Payment reference', type: 'text', required: true }]}
        onSubmit={async (v) => {
          await http.post(`${base}/settlement/process`, { paymentReference: v.paymentReference });
          toast('success', 'Settlement paid');
          setDlg(null);
          refresh();
        }}
      />
    </Dialog>
  );
}

function MyExit() {
  const http = useHttp();
  const toast = useToast();
  const qc = useQueryClient();
  const lc = bcp47(useLocale());
  const mine = useQuery({ queryKey: ['exit', 'mine'], queryFn: () => http.get<any[]>('/api/v1/exit/resignations/me') });
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState<any>(null);
  const policy = useQuery({
    queryKey: ['exit', 'policy'],
    queryFn: () => http.get<any>('/api/v1/exit/policy').catch(() => null),
  });
  const rows = mine.data ?? [];
  const active = rows.find((r) => !['COMPLETED', 'WITHDRAWN', 'MANAGER_REJECTED'].includes(r.status));
  return (
    <div className="hrp-page">
      <div className="hrp-card">
        <div className="hrp-row">
          <div>
            <h2 style={{ margin: 0 }}>
              <Icon name="logout" />
              Resignation
            </h2>
            <p className="hrp-muted" style={{ margin: '4px 0 0' }}>
              Default notice period: {policy.data?.defaultNoticeDays ?? 60} days. Your manager approves, then HR
              confirms the last working day.
            </p>
          </div>
          <span className="hrp-spacer" />
          {!active && (
            <Button variant="contained" color="error" onClick={() => setOpen(true)}>
              Submit resignation
            </Button>
          )}
        </div>
      </div>
      <div className="hrp-card flush">
        <DataTable
          rows={rows}
          rowKey={(r: any) => r.id}
          loading={mine.isFetching}
          onRowClick={setSel}
          emptyTitle="No resignation on record"
          emptyHint="Nothing to show — you have not resigned."
          columns={[
            { key: 'submittedOn', header: 'Submitted', render: (r: any) => fmtDate(r.submittedOn, lc) },
            {
              key: 'requestedLastWorkingDay',
              header: 'Requested last day',
              render: (r: any) => fmtDate(r.requestedLastWorkingDay, lc),
            },
            {
              key: 'confirmedLastWorkingDay',
              header: 'Confirmed',
              render: (r: any) => (r.confirmedLastWorkingDay ? fmtDate(r.confirmedLastWorkingDay, lc) : '—'),
            },
            { key: 'status', header: 'Status', render: (r: any) => <StatusChip status={r.status} /> },
            {
              key: 'a',
              header: '',
              align: 'right',
              render: (r: any) =>
                ['SUBMITTED', 'MANAGER_APPROVED'].includes(r.status) ? (
                  <Button
                    size="small"
                    color="warning"
                    onClick={async (e) => {
                      e.stopPropagation();
                      try {
                        await http.post(`/api/v1/exit/resignations/${r.id}/withdraw`);
                        toast('success', 'Withdrawn');
                        qc.invalidateQueries({ queryKey: ['exit'] });
                      } catch (er: any) {
                        toast('error', er.message);
                      }
                    }}
                  >
                    Withdraw
                  </Button>
                ) : null,
            },
          ]}
        />
      </div>
      <FormDialog
        open={open}
        title="Submit resignation"
        onClose={() => setOpen(false)}
        defaults={{ requestedLastWorkingDay: new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10) }}
        fields={[
          { key: 'requestedLastWorkingDay', label: 'Requested last working day', type: 'date', required: true },
          { key: 'reason', label: 'Reason', type: 'richtext', required: true },
        ]}
        onSubmit={async (v) => {
          await http.post('/api/v1/exit/resignations', {
            requestedLastWorkingDay: v.requestedLastWorkingDay,
            reason: String(v.reason)
              .replace(/<[^>]+>/g, ' ')
              .trim(),
          });
          toast('success', 'Resignation submitted');
          setOpen(false);
          qc.invalidateQueries({ queryKey: ['exit'] });
        }}
      />
      {sel && <Detail r={sel} staff={false} onClose={() => setSel(null)} />}
    </div>
  );
}

function Approvals() {
  const http = useHttp();
  const toast = useToast();
  const qc = useQueryClient();
  const lc = bcp47(useLocale());
  const q = useQuery({
    queryKey: ['exit', 'pending'],
    queryFn: () =>
      http.get<any>('/api/v1/exit/resignations/pending').then((r) => (Array.isArray(r) ? r : r.content ?? [])),
  });
  const [d, setD] = useState<{ r: any; approve: boolean } | null>(null);
  return (
    <div className="hrp-page">
      <div className="hrp-card flush">
        <DataTable
          rows={q.data ?? []}
          rowKey={(r: any) => r.id}
          loading={q.isFetching}
          error={q.error}
          emptyTitle="No resignations awaiting your decision"
          columns={[
            { key: 'employeeName', header: 'Employee', render: (r: any) => <strong>{r.employeeName}</strong> },
            { key: 'submittedOn', header: 'Submitted', render: (r: any) => fmtDate(r.submittedOn, lc) },
            {
              key: 'requestedLastWorkingDay',
              header: 'Requested last day',
              render: (r: any) => fmtDate(r.requestedLastWorkingDay, lc),
            },
            { key: 'reason', header: 'Reason' },
            {
              key: 'a',
              header: '',
              align: 'right',
              render: (r: any) => (
                <>
                  <Button size="small" onClick={() => setD({ r, approve: true })}>
                    Approve
                  </Button>
                  <Button size="small" color="error" onClick={() => setD({ r, approve: false })}>
                    Reject
                  </Button>
                </>
              ),
            },
          ]}
        />
      </div>
      <FormDialog
        open={!!d}
        title={d?.approve ? 'Approve resignation' : 'Reject resignation'}
        onClose={() => setD(null)}
        fields={[{ key: 'comment', label: 'Comment', type: 'textarea', full: true }]}
        onSubmit={async (v) => {
          await http.post(`/api/v1/exit/resignations/${d!.r.id}/manager-decision`, {
            approve: d!.approve,
            comment: v.comment || null,
          });
          toast('success', d!.approve ? 'Approved' : 'Rejected');
          setD(null);
          qc.invalidateQueries({ queryKey: ['exit'] });
        }}
      />
    </div>
  );
}

function AllExits() {
  const http = useHttp();
  const lc = bcp47(useLocale());
  const user = useUser();
  const [sel, setSel] = useState<any>(null);
  const [page, setPage] = useState(0);
  const q = useQuery({
    queryKey: ['exit', 'all', page],
    queryFn: () => http.get<any>('/api/v1/exit/resignations', { page, size: 20, sort: 'createdAt,desc' }),
    placeholderData: (p) => p,
  });
  const sum = useQuery({
    queryKey: ['exit', 'summary'],
    queryFn: () => http.get<any>('/api/v1/exit/reports/summary').catch(() => null),
  });
  const staff = !!user?.roles.some((r) => HR.includes(r));
  return (
    <div className="hrp-page">
      <div className="hrp-grid cols-2">
        <StatCard label="Total exit cases" value={sum.data?.total ?? q.data?.totalElements ?? 0} icon="logout" />
        <DonutCard
          title="Exit pipeline"
          height={200}
          data={Object.entries(sum.data?.byStatus ?? {}).map(([name, value]) => ({
            name: name.replace(/_/g, ' '),
            value: value as number,
          }))}
        />
      </div>
      <div className="hrp-card flush">
        <DataTable
          rows={q.data?.content ?? []}
          rowKey={(r: any) => r.id}
          total={q.data?.totalElements}
          page={page}
          size={20}
          onPage={setPage}
          loading={q.isFetching}
          error={q.error}
          onRowClick={setSel}
          columns={[
            { key: 'employeeName', header: 'Employee', render: (r: any) => <strong>{r.employeeName}</strong> },
            { key: 'submittedOn', header: 'Submitted', render: (r: any) => fmtDate(r.submittedOn, lc) },
            {
              key: 'confirmedLastWorkingDay',
              header: 'Last day',
              render: (r: any) => fmtDate(r.confirmedLastWorkingDay ?? r.requestedLastWorkingDay, lc),
            },
            { key: 'status', header: 'Status', render: (r: any) => <StatusChip status={r.status} /> },
          ]}
        />
      </div>
      {sel && <Detail r={sel} staff={staff} onClose={() => setSel(null)} />}
    </div>
  );
}

function Policy() {
  const http = useHttp();
  const cfg = useMemo<CrudConfig>(
    () => ({
      title: 'Exit policy',
      singular: 'Policy',
      list: { path: '/api/v1/exit/policy' },
      idKey: 'defaultNoticeDays',
      columns: [
        { key: 'defaultNoticeDays', header: 'Default notice (days)' },
        { key: 'maxWaiverDays', header: 'Max waiver (days)' },
        { key: 'withdrawalAfterConfirmation', header: 'Withdraw after confirmation', type: 'bool' },
        { key: 'salaryDaysPerMonth', header: 'Salary days / month' },
      ],
      fields: [
        { key: 'defaultNoticeDays', label: 'Default notice period (days)', type: 'number' },
        { key: 'maxWaiverDays', label: 'Max waiver (days)', type: 'number' },
        { key: 'salaryDaysPerMonth', label: 'Salary days per month', type: 'number' },
        { key: 'withdrawalAfterConfirmation', label: 'Allow withdrawal after confirmation', type: 'bool' },
      ],
      toPayload: (v) => ({
        defaultNoticeDays: Number(v.defaultNoticeDays),
        maxWaiverDays: Number(v.maxWaiverDays),
        salaryDaysPerMonth: Number(v.salaryDaysPerMonth),
        withdrawalAfterConfirmation: !!v.withdrawalAfterConfirmation,
      }),
      update: { path: () => '/api/v1/exit/policy', method: 'PUT' },
    }),
    []
  );
  void http;
  void Switch;
  void FormControlLabel;
  void TextField;
  void EmptyState;
  return <CrudPage config={cfg} />;
}

function Alumni() {
  const http = useHttp();
  const q = useQuery({
    queryKey: ['alumni'],
    queryFn: () =>
      http.get<any>('/api/v1/employees', { status: 'RESIGNED', size: 100 }).then(async (a) => {
        const t = await http.get<any>('/api/v1/employees', { status: 'TERMINATED', size: 100 });
        return [...a.content, ...t.content];
      }),
  });
  return (
    <div className="hrp-page">
      <div className="hrp-card flush">
        <DataTable
          rows={q.data ?? []}
          rowKey={(r: any) => r.id}
          loading={q.isFetching}
          error={q.error}
          emptyTitle="No alumni yet"
          emptyHint="Employees who have left appear here."
          columns={[
            { key: 'employeeCode', header: 'Code' },
            { key: 'fullName', header: 'Alumni' },
            { key: 'workEmail', header: 'Email' },
            { key: 'exitDate', header: 'Left on', render: (r: any) => fmtDate(r.exitDate) },
            { key: 'status', header: 'Status', render: (r: any) => <StatusChip status={r.status} /> },
          ]}
        />
      </div>
    </div>
  );
}

export function Exit() {
  const user = useUser();
  const hr = !!user?.roles.some((r) => HR.includes(r));
  const lead = !!user?.roles.some((r) => [...HR, 'MANAGER', 'PROJECT_MANAGER', 'HR_EXECUTIVE'].includes(r));
  return (
    <TabbedPage
      title="Exit & offboarding"
      subtitle="Resignation, approvals, notice period, clearance checklist, exit interview, full & final settlement and alumni."
      tabs={[
        { id: 'mine', label: 'My resignation', element: <MyExit /> },
        { id: 'approvals', label: 'Approvals', hidden: !lead, element: <Approvals /> },
        {
          id: 'cases',
          label: 'All exit cases',
          hidden: !(hr || user?.roles.includes('HR_EXECUTIVE')),
          element: <AllExits />,
        },
        { id: 'alumni', label: 'Alumni', hidden: !lead, element: <Alumni /> },
        { id: 'policy', label: 'Policy', hidden: !hr, element: <Policy /> },
      ]}
    />
  );
}
