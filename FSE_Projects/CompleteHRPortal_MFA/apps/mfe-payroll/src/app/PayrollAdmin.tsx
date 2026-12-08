import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import {
  BarCard,
  ConfirmDialog,
  CrudPage,
  DataTable,
  EmployeePicker,
  FormDialog,
  Icon,
  LineCard,
  RecordWorkspace,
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
import { download, fmtDate, fmtMoney, today } from '@hrp/utils';

const curMonth = () => new Date().toISOString().slice(0, 7);
const fyNow = `${new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1}-${String(
  ((new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1) + 1) % 100
).padStart(2, '0')}`;

function Runs() {
  const http = useHttp();
  const toast = useToast();
  const qc = useQueryClient();
  const lc = bcp47(useLocale());
  const user = useUser();
  const [month, setMonth] = useState(curMonth());
  const [sel, setSel] = useState<any>(null);
  const [act, setAct] = useState<{ kind: string; run: any } | null>(null);
  const q = useQuery({
    queryKey: ['runs'],
    queryFn: () => http.get<any>('/api/v1/payroll/runs', { size: 24, sort: 'payrollMonth,desc' }),
  });
  const entries = useQuery({
    queryKey: ['run-entries', sel?.id],
    enabled: !!sel,
    queryFn: () => http.get<any>(`/api/v1/payroll/runs/${sel.id}/entries`, { size: 100 }),
  });
  const m = useMutation({
    mutationFn: async (a: { kind: string; run?: any }) => {
      switch (a.kind) {
        case 'create':
          return http.post('/api/v1/payroll/runs', { month });
        case 'process':
          return http.post(`/api/v1/payroll/runs/${a.run.id}/process`, {});
        case 'approve':
          return http.post(`/api/v1/payroll/runs/${a.run.id}/approve`, {});
        case 'finalize':
          return http.post(`/api/v1/payroll/runs/${a.run.id}/finalize`, {});
        default:
          return http.post(`/api/v1/payroll/runs/${a.run.id}/payslips/generate`);
      }
    },
    onSuccess: (_, a) => {
      toast('success', `Payroll ${a.kind.replace('/generate', ' payslips')} done`);
      qc.invalidateQueries({ queryKey: ['runs'] });
      setAct(null);
    },
    onError: (e: any) => {
      toast('error', e.message);
      setAct(null);
    },
  });
  const canApprove = user?.roles.some((r) => ['FINANCE_ADMIN', 'SUPER_ADMIN'].includes(r));
  const rows = q.data?.content ?? [];
  const total = rows[0];
  return (
    <div className="hrp-page">
      <div className="hrp-grid cols-4">
        <StatCard label="Latest run" value={total?.payrollMonth ?? '—'} hint={total?.status} icon="event_repeat" />
        <StatCard label="Employees paid" value={total?.employeeCount ?? 0} icon="groups" tone="info" />
        <StatCard
          label="Gross"
          value={total ? fmtMoney(total.totalGross, lc) : '—'}
          icon="trending_up"
          tone="success"
        />
        <StatCard label="Net" value={total ? fmtMoney(total.totalNet, lc) : '—'} icon="payments" tone="success" />
      </div>
      <div className="hrp-card">
        <div className="hrp-row" style={{ flexWrap: 'wrap' }}>
          <TextField
            type="month"
            label="Payroll month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ width: 200 }}
          />
          <Button
            variant="contained"
            startIcon={<Icon name="play_arrow" />}
            onClick={() => m.mutate({ kind: 'create' })}
            disabled={m.isPending}
          >
            Create payroll run
          </Button>
          <span className="hrp-muted">
            Workflow: create → process (attendance/LOP/overtime/statutory) → approve (Finance) → finalize → generate
            payslips. All figures are demo calculations.
          </span>
        </div>
      </div>
      <div className="hrp-card flush">
        <DataTable
          rows={rows}
          rowKey={(r: any) => r.id}
          loading={q.isFetching}
          error={q.error}
          onRetry={() => q.refetch()}
          onRowClick={setSel}
          columns={[
            { key: 'payrollMonth', header: 'Month', render: (r: any) => <strong>{r.payrollMonth}</strong> },
            { key: 'status', header: 'Status', render: (r: any) => <StatusChip status={r.status} /> },
            { key: 'employeeCount', header: 'Employees', align: 'right' },
            { key: 'totalGross', header: 'Gross', align: 'right', render: (r: any) => fmtMoney(r.totalGross, lc) },
            {
              key: 'totalDeductions',
              header: 'Deductions',
              align: 'right',
              render: (r: any) => fmtMoney(r.totalDeductions, lc),
            },
            { key: 'totalNet', header: 'Net', align: 'right', render: (r: any) => fmtMoney(r.totalNet, lc) },
            {
              key: 'a',
              header: 'Actions',
              align: 'right',
              render: (r: any) => (
                <span onClick={(e) => e.stopPropagation()}>
                  {r.status === 'DRAFT' && (
                    <Button size="small" onClick={() => setAct({ kind: 'process', run: r })}>
                      Process
                    </Button>
                  )}
                  {r.status === 'PROCESSED' && (
                    <Button size="small" disabled={!canApprove} onClick={() => setAct({ kind: 'approve', run: r })}>
                      Approve
                    </Button>
                  )}
                  {r.status === 'APPROVED' && (
                    <Button size="small" onClick={() => setAct({ kind: 'finalize', run: r })}>
                      Finalize
                    </Button>
                  )}
                  {r.status === 'FINALIZED' && (
                    <Button size="small" onClick={() => setAct({ kind: 'payslips/generate', run: r })}>
                      Generate payslips
                    </Button>
                  )}
                  {['DRAFT', 'PROCESSED'].includes(r.status) && (
                    <Button size="small" color="error" onClick={() => setAct({ kind: 'delete', run: r })}>
                      Delete
                    </Button>
                  )}
                </span>
              ),
            },
          ]}
        />
      </div>
      {sel && (
        <div className="hrp-card flush">
          <div style={{ padding: '16px 20px 0' }} className="hrp-row">
            <h2 style={{ margin: 0 }}>Employee-wise payroll — {sel.payrollMonth}</h2>
            <span className="hrp-spacer" />
            <Button onClick={() => setSel(null)}>Close</Button>
          </div>
          <DataTable
            rows={entries.data?.content ?? []}
            rowKey={(r: any) => r.id}
            loading={entries.isFetching}
            columns={[
              { key: 'employeeCode', header: 'Code' },
              { key: 'employeeName', header: 'Employee' },
              { key: 'paidDays', header: 'Paid days', align: 'right' },
              { key: 'lopDays', header: 'LOP', align: 'right' },
              { key: 'overtimeMinutes', header: 'OT (min)', align: 'right' },
              { key: 'gross', header: 'Gross', align: 'right', render: (r: any) => fmtMoney(r.gross, lc) },
              {
                key: 'deductions',
                header: 'Deductions',
                align: 'right',
                render: (r: any) => fmtMoney(r.deductions, lc),
              },
              { key: 'net', header: 'Net', align: 'right', render: (r: any) => <strong>{fmtMoney(r.net, lc)}</strong> },
            ]}
          />
        </div>
      )}
      <ConfirmDialog
        open={!!act}
        danger={act?.kind === 'delete'}
        title={act ? `${act.kind.replace('payslips/generate', 'generate payslips')} — ${act.run.payrollMonth}` : ''}
        text="This acts on every employee in the run."
        confirmLabel="Confirm"
        onClose={() => setAct(null)}
        onConfirm={async () => {
          if (act!.kind === 'delete') {
            await http.del(`/api/v1/payroll/runs/${act!.run.id}`);
            toast('success', 'Run deleted');
            qc.invalidateQueries({ queryKey: ['runs'] });
            setAct(null);
          } else await m.mutateAsync({ kind: act!.kind, run: act!.run });
        }}
      />
    </div>
  );
}

function Salaries() {
  const http = useHttp();
  const toast = useToast();
  const lc = bcp47(useLocale());
  const [open, setOpen] = useState<'assign' | 'revise' | null>(null);
  const [emp, setEmp] = useState<string>('');
  const structs = useQuery({ queryKey: ['structs'], queryFn: () => http.get<any[]>('/api/v1/payroll/structures') });
  const dir = useQuery({
    queryKey: ['dir-all'],
    queryFn: () => http.get<any>('/api/v1/employees/directory', { size: 200 }),
  });
  const sal = useQuery({
    queryKey: ['sal-all', dir.data?.content?.length],
    enabled: !!dir.data,
    queryFn: async () =>
      Promise.all(
        (dir.data.content as any[]).map(async (e) => {
          try {
            const s = await http.get<any>(`/api/v1/payroll/employees/${e.id}/salary`);
            return { ...e, ...s, hasSalary: true };
          } catch {
            return { ...e, hasSalary: false };
          }
        })
      ),
  });
  const choices = (structs.data ?? []).map((s) => ({ value: s.id, label: s.name }));
  return (
    <div className="hrp-page">
      <div className="hrp-card flush">
        <DataTable
          rows={sal.data ?? []}
          rowKey={(r: any) => r.id ?? r.employeeId}
          loading={sal.isLoading}
          columns={[
            { key: 'employeeCode', header: 'Code' },
            { key: 'fullName', header: 'Employee' },
            {
              key: 'structureName',
              header: 'Structure',
              render: (r: any) => r.structureName ?? <span className="hrp-muted">not assigned</span>,
            },
            {
              key: 'annualCtc',
              header: 'Annual CTC',
              align: 'right',
              render: (r: any) => (r.annualCtc ? fmtMoney(r.annualCtc, lc) : '—'),
            },
            { key: 'effectiveFrom', header: 'Effective', render: (r: any) => fmtDate(r.effectiveFrom, lc) },
            {
              key: 'a',
              header: '',
              align: 'right',
              render: (r: any) => (
                <Button
                  size="small"
                  onClick={() => {
                    setEmp(r.employeeId ?? r.id);
                    setOpen(r.hasSalary ? 'revise' : 'assign');
                  }}
                >
                  {r.hasSalary ? 'Revise' : 'Assign'}
                </Button>
              ),
            },
          ]}
        />
      </div>
      <FormDialog
        open={open === 'assign'}
        title="Assign salary structure"
        fields={[
          { key: 'structureId', label: 'Structure', type: 'select', choices, required: true },
          { key: 'annualCtc', label: 'Annual CTC (INR)', type: 'money', required: true },
          { key: 'effectiveFrom', label: 'Effective from', type: 'date', required: true },
        ]}
        defaults={{ effectiveFrom: today(), structureId: choices[0]?.value }}
        onClose={() => setOpen(null)}
        onSubmit={async (v) => {
          await http.post(`/api/v1/payroll/employees/${emp}/salary`, {
            structureId: v.structureId,
            annualCtc: Number(v.annualCtc),
            effectiveFrom: v.effectiveFrom,
            currency: 'INR',
          });
          toast('success', 'Salary assigned');
          setOpen(null);
          sal.refetch();
        }}
      />
      <FormDialog
        open={open === 'revise'}
        title="Propose salary revision"
        fields={[
          { key: 'newCtc', label: 'New annual CTC (INR)', type: 'money', required: true },
          { key: 'newStructureId', label: 'Structure', type: 'select', choices },
          { key: 'effectiveFrom', label: 'Effective from', type: 'date', required: true },
          { key: 'reason', label: 'Reason', type: 'textarea', full: true },
        ]}
        defaults={{ effectiveFrom: today() }}
        onClose={() => setOpen(null)}
        onSubmit={async (v) => {
          await http.post(`/api/v1/payroll/employees/${emp}/revisions`, {
            newCtc: Number(v.newCtc),
            newStructureId: v.newStructureId || null,
            effectiveFrom: v.effectiveFrom,
            reason: v.reason || null,
          });
          toast('success', 'Revision submitted for approval');
          setOpen(null);
        }}
      />
    </div>
  );
}

function Proofs() {
  const http = useHttp();
  const toast = useToast();
  const qc = useQueryClient();
  const lc = bcp47(useLocale());
  const q = useQuery({ queryKey: ['proofs-pending'], queryFn: () => http.get<any[]>('/api/v1/tax/proofs/pending') });
  const [dlg, setDlg] = useState<{ p: any; ok: boolean } | null>(null);
  return (
    <div className="hrp-page">
      <div className="hrp-card flush">
        <DataTable
          rows={q.data ?? []}
          rowKey={(r: any) => r.id}
          loading={q.isFetching}
          error={q.error}
          emptyTitle="No investment proofs to verify"
          columns={[
            { key: 'fileName', header: 'Proof' },
            { key: 'investmentId', header: 'Investment', render: (r: any) => String(r.investmentId).slice(0, 8) },
            { key: 'status', header: 'Status', render: (r: any) => <StatusChip status={r.status} /> },
            { key: 'createdAt', header: 'Uploaded', render: (r: any) => fmtDate(r.createdAt, lc) },
            {
              key: 'a',
              header: '',
              align: 'right',
              render: (r: any) => (
                <>
                  <Button size="small" onClick={() => setDlg({ p: r, ok: true })}>
                    Verify
                  </Button>
                  <Button size="small" color="error" onClick={() => setDlg({ p: r, ok: false })}>
                    Reject
                  </Button>
                </>
              ),
            },
          ]}
        />
      </div>
      <FormDialog
        open={!!dlg}
        title={dlg?.ok ? 'Verify proof' : 'Reject proof'}
        onClose={() => setDlg(null)}
        fields={
          dlg?.ok
            ? [
                { key: 'approvedAmount', label: 'Approved amount (INR)', type: 'money', required: true },
                { key: 'comment', label: 'Comment', type: 'text', full: true },
              ]
            : [{ key: 'comment', label: 'Reason', type: 'textarea', required: true, full: true }]
        }
        onSubmit={async (v) => {
          if (dlg!.ok)
            await http.post(`/api/v1/tax/proofs/${dlg!.p.id}/verify`, {
              approvedAmount: Number(v.approvedAmount),
              comment: v.comment || null,
            });
          else await http.post(`/api/v1/tax/proofs/${dlg!.p.id}/reject`, { comment: v.comment });
          toast('success', 'Done');
          setDlg(null);
          qc.invalidateQueries({ queryKey: ['proofs-pending'] });
        }}
      />
    </div>
  );
}

function TaxDocs() {
  const http = useHttp();
  const toast = useToast();
  const [emp, setEmp] = useState<string>('');
  const [open, setOpen] = useState(false);
  const q = useQuery({
    queryKey: ['tax-docs', emp],
    enabled: !!emp,
    queryFn: () => http.get<any[]>('/api/v1/tax/documents', { employeeId: emp, financialYear: fyNow }),
  });
  const tds = useQuery({
    queryKey: ['tds', emp],
    enabled: !!emp,
    queryFn: () => http.get<any>('/api/v1/tax/monthly-tds', { employeeId: emp, month: curMonth() }).catch(() => null),
  });
  return (
    <div className="hrp-page">
      <div className="hrp-card">
        <div className="hrp-row" style={{ flexWrap: 'wrap' }}>
          <div style={{ width: 340 }}>
            <EmployeePicker label="Employee" value={emp} onChange={(v) => setEmp(v ?? '')} />
          </div>
          {tds.data && (
            <span className="hrp-chip primary">
              TDS this month: {fmtMoney(tds.data.tds)} ({tds.data.regime})
            </span>
          )}
          <span className="hrp-spacer" />
          <Button
            variant="contained"
            disabled={!emp}
            startIcon={<Icon name="upload_file" />}
            onClick={() => setOpen(true)}
          >
            Attach Form 16 / statement
          </Button>
        </div>
      </div>
      <div className="hrp-card flush">
        <DataTable
          rows={q.data ?? []}
          rowKey={(r: any) => r.id}
          loading={q.isFetching}
          emptyTitle={emp ? 'No tax documents' : 'Select an employee'}
          columns={[
            { key: 'docType', header: 'Type' },
            { key: 'financialYear', header: 'FY' },
            { key: 'fileName', header: 'File' },
            { key: 'createdAt', header: 'Added', render: (r: any) => fmtDate(r.createdAt) },
          ]}
        />
      </div>
      <FormDialog
        open={open}
        title="Attach tax document"
        onClose={() => setOpen(false)}
        defaults={{ financialYear: fyNow, docType: 'FORM16_PART_B' }}
        fields={[
          { key: 'financialYear', label: 'Financial year', type: 'text', required: true },
          {
            key: 'docType',
            label: 'Type',
            type: 'select',
            options: ['FORM16_PART_A', 'FORM16_PART_B', 'TAX_STATEMENT', 'OTHER'],
            required: true,
          },
          {
            key: 'documentId',
            label: 'Document id (from Document Management)',
            type: 'text',
            required: true,
            full: true,
          },
          { key: 'fileName', label: 'File name', type: 'text' },
        ]}
        onSubmit={async (v) => {
          await http.post('/api/v1/tax/documents', {
            employeeId: emp,
            financialYear: v.financialYear,
            docType: v.docType,
            documentId: v.documentId,
            fileName: v.fileName || null,
          });
          toast('success', 'Attached');
          setOpen(false);
          q.refetch();
        }}
      />
    </div>
  );
}

function EmployeePayslips() {
  const http = useHttp();
  const lc = bcp47(useLocale());
  const toast = useToast();
  const [emp, setEmp] = useState<string>('');
  const q = useQuery({
    queryKey: ['ps-emp', emp],
    enabled: !!emp,
    queryFn: () => http.get<any[]>(`/api/v1/payroll/payslips/employee/${emp}`),
  });
  const loans = useQuery({
    queryKey: ['loans-emp', emp],
    enabled: !!emp,
    queryFn: () => http.get<any[]>(`/api/v1/payroll/loans/employee/${emp}`),
  });
  return (
    <div className="hrp-page">
      <div className="hrp-card">
        <div style={{ maxWidth: 360 }}>
          <EmployeePicker label="Employee" value={emp} onChange={(v) => setEmp(v ?? '')} />
        </div>
      </div>
      <div className="hrp-card flush">
        <DataTable
          rows={q.data ?? []}
          rowKey={(r: any) => r.id}
          loading={q.isFetching}
          emptyTitle={emp ? 'No payslips' : 'Select an employee'}
          columns={[
            { key: 'payrollMonth', header: 'Month' },
            { key: 'gross', header: 'Gross', align: 'right', render: (r: any) => fmtMoney(r.gross, lc) },
            { key: 'net', header: 'Net', align: 'right', render: (r: any) => fmtMoney(r.net, lc) },
            {
              key: 'a',
              header: '',
              align: 'right',
              render: (r: any) => (
                <Button
                  size="small"
                  startIcon={<Icon name="download" />}
                  onClick={async () => {
                    download(await http.blob(`/api/v1/payroll/payslips/${r.id}/download`), r.fileName ?? 'payslip.pdf');
                  }}
                >
                  PDF
                </Button>
              ),
            },
          ]}
        />
      </div>
      <div className="hrp-card flush">
        <div style={{ padding: '16px 20px 0' }}>
          <h2>Loans</h2>
        </div>
        <DataTable
          rows={loans.data ?? []}
          rowKey={(r: any) => r.id}
          loading={loans.isFetching}
          emptyTitle="No loans"
          columns={[
            { key: 'description', header: 'Loan' },
            { key: 'principal', header: 'Principal', render: (r: any) => fmtMoney(r.principal, lc) },
            { key: 'emi', header: 'EMI', render: (r: any) => fmtMoney(r.emi, lc) },
            { key: 'outstanding', header: 'Outstanding', render: (r: any) => fmtMoney(r.outstanding, lc) },
            { key: 'status', header: 'Status', render: (r: any) => <StatusChip status={r.status} /> },
            {
              key: 'a',
              header: '',
              align: 'right',
              render: (r: any) =>
                r.status === 'ACTIVE' ? (
                  <Button
                    size="small"
                    color="warning"
                    onClick={async () => {
                      await http.patch(`/api/v1/payroll/loans/${r.id}/close`);
                      toast('success', 'Loan closed');
                      loans.refetch();
                    }}
                  >
                    Close loan
                  </Button>
                ) : null,
            },
          ]}
        />
      </div>
    </div>
  );
}

function Reports() {
  const http = useHttp();
  const m = curMonth();
  const monthly = useQuery({
    queryKey: ['rep-monthly'],
    queryFn: async () => {
      const out: any[] = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const k = d.toISOString().slice(0, 7);
        try {
          out.push(await http.get<any>('/api/v1/payroll/reports/monthly', { month: k }));
        } catch {
          /* no run */
        }
      }
      return out;
    },
  });
  const comps = useQuery({
    queryKey: ['rep-comp'],
    queryFn: () => http.get<any[]>('/api/v1/payroll/reports/components', { month: m }).catch(() => [] as any[]),
  });
  const depts = useQuery({
    queryKey: ['rep-dept'],
    queryFn: () => http.get<any[]>('/api/v1/payroll/reports/departments', { month: m }).catch(() => [] as any[]),
  });
  const org = useQuery({
    queryKey: ['org-d'],
    queryFn: () => http.get<any>('/api/v1/organization/departments', { size: 100 }),
  });
  const dn = Object.fromEntries((org.data?.content ?? []).map((d: any) => [d.id, d.name]));
  return (
    <div className="hrp-page">
      <div className="hrp-grid cols-2">
        <LineCard
          title="Payroll cost trend"
          subtitle="Gross vs net, last 6 months"
          area
          data={(monthly.data ?? []).map((r) => ({ name: r.month, gross: r.totalGross, net: r.totalNet }))}
          series={[
            { key: 'gross', label: 'Gross' },
            { key: 'net', label: 'Net' },
          ]}
          loading={monthly.isLoading}
        />
        <BarCard
          title="Department-wise payroll"
          subtitle={m}
          data={(depts.data ?? []).map((d: any) => ({
            name: dn[d.departmentId] ?? d.departmentId?.slice(0, 6),
            gross: d.gross,
            net: d.net,
          }))}
          series={[
            { key: 'gross', label: 'Gross' },
            { key: 'net', label: 'Net' },
          ]}
          loading={depts.isLoading}
        />
        <BarCard
          title="Component totals"
          subtitle={m}
          horizontal
          data={(comps.data ?? []).map((c: any) => ({
            name: c.componentName ?? c.componentCode,
            total: c.total ?? c.amount,
          }))}
          series={[{ key: 'total', label: 'Amount' }]}
          loading={comps.isLoading}
        />
      </div>
    </div>
  );
}

export function PayrollAdmin() {
  const http = useHttp();
  const toast = useToast();
  const lc = bcp47(useLocale());
  const structs = useQuery({ queryKey: ['structs'], queryFn: () => http.get<any[]>('/api/v1/payroll/structures') });
  const comps = useQuery({ queryKey: ['components'], queryFn: () => http.get<any[]>('/api/v1/payroll/components') });
  const decide = async (kind: string, id: string, _base: string) => {
    if (kind === 'approve') await http.post(`/api/v1/payroll/revisions/${id}/approve`, { comment: null });
    else await http.post(`/api/v1/payroll/revisions/${id}/reject`, { comment: 'Rejected' });
    return kind === 'approve' ? 'Approved' : 'Rejected';
  };
  const cfg = useMemo(() => {
    const componentChoices = (comps.data ?? []).map((c: any) => ({ value: c.id, label: `${c.code} — ${c.name}` }));
    const base = (s: Partial<CrudConfig>): CrudConfig =>
      ({ singular: '', fields: [], columns: [], list: { path: '' }, title: '', hideHeader: true, ...s } as CrudConfig);
    return {
      components: base({
        title: 'Salary components',
        singular: 'Component',
        list: { path: '/api/v1/payroll/components' },
        columns: [
          { key: 'code', header: 'Code' },
          { key: 'name', header: 'Name' },
          { key: 'type', header: 'Type' },
          { key: 'calcType', header: 'Calculation' },
          { key: 'taxable', header: 'Taxable', type: 'bool' },
          { key: 'displayOrder', header: 'Order' },
          { key: 'active', header: 'Active', type: 'bool' },
        ],
        fields: [
          { key: 'code', label: 'Code', type: 'text', required: true },
          { key: 'name', label: 'Name', type: 'text', required: true },
          {
            key: 'type',
            label: 'Type',
            type: 'select',
            options: ['EARNING', 'DEDUCTION', 'EMPLOYER_CONTRIBUTION'],
            required: true,
          },
          {
            key: 'calcType',
            label: 'Calculation',
            type: 'select',
            options: ['FIXED', 'PERCENT_OF_CTC', 'PERCENT_OF_BASIC', 'BALANCE'],
            required: true,
          },
          { key: 'taxable', label: 'Taxable', type: 'bool' },
          { key: 'displayOrder', label: 'Display order', type: 'number' },
          { key: 'active', label: 'Active', type: 'bool' },
        ],
        toPayload: (v) => ({ ...v, displayOrder: Number(v.displayOrder || 0), active: v.active !== false }),
        create: { path: '/api/v1/payroll/components' },
        update: { path: (r) => `/api/v1/payroll/components/${r.id}` },
      }),
      structures: base({
        title: 'Salary structures',
        singular: 'Structure',
        list: { path: '/api/v1/payroll/structures' },
        columns: [
          { key: 'name', header: 'Structure' },
          { key: 'description', header: 'Description' },
          { key: 'n', header: 'Components', value: (s) => (s.components ?? []).length },
          { key: 'active', header: 'Active', type: 'bool' },
        ],
        fields: [
          { key: 'name', label: 'Name', type: 'text', required: true },
          { key: 'description', label: 'Description', type: 'text', full: true },
          {
            key: 'lines',
            label: 'Components (CODE=value)',
            type: 'tags',
            full: true,
            required: true,
            hint: 'Value is % or fixed amount depending on the component calculation type.',
          },
          { key: 'active', label: 'Active', type: 'bool' },
        ],
        toForm: (s) => ({ ...s, lines: (s.components ?? []).map((c: any) => `${c.componentCode}=${c.value}`) }),
        toPayload: (v) => ({
          name: v.name,
          description: v.description || null,
          active: v.active !== false,
          components: (v.lines as string[])
            .map((l) => {
              const [code, val] = l.split('=');
              const c = (comps.data ?? []).find((x: any) => x.code === code.trim());
              return c ? { componentId: c.id, value: Number(val) } : null;
            })
            .filter(Boolean),
        }),
        create: { path: '/api/v1/payroll/structures' },
        update: { path: (r) => `/api/v1/payroll/structures/${r.id}` },
        remove: { path: (r) => `/api/v1/payroll/structures/${r.id}` },
      }),
      config: base({
        title: 'Statutory & payroll configuration',
        singular: 'Setting',
        list: { path: '/api/v1/payroll/config' },
        idKey: 'key',
        columns: [
          { key: 'key', header: 'Key' },
          { key: 'value', header: 'Value' },
          { key: 'description', header: 'Description' },
        ],
        fields: [
          { key: 'value', label: 'Value', type: 'text', required: true },
          { key: 'description', label: 'Description', type: 'text', full: true },
        ],
        toPayload: (v) => ({ value: String(v.value), description: v.description || null }),
        update: { path: (r) => `/api/v1/payroll/config/${r.key}`, method: 'PUT' },
        emptyHint: 'Rates are configurable SAMPLES — verify against current statutory rules.',
      }),
      revisions: base({
        title: 'Salary revisions',
        singular: 'Revision',
        canWrite: false,
        list: { path: '/api/v1/payroll/revisions' },
        columns: [
          { key: 'employeeId', header: 'Employee', value: (r) => String(r.employeeId).slice(0, 8) },
          { key: 'oldCtc', header: 'Old CTC', type: 'money' },
          { key: 'newCtc', header: 'New CTC', type: 'money' },
          { key: 'effectiveFrom', header: 'Effective', type: 'date' },
          { key: 'reason', header: 'Reason' },
          { key: 'status', header: 'Status', type: 'status' },
        ],
        rowActions: [
          {
            label: 'Approve',
            icon: 'check_circle',
            show: (r) => r.status === 'PENDING',
            run: (r) => decide('approve', r.id, 'revisions'),
          },
          {
            label: 'Reject',
            icon: 'cancel',
            show: (r) => r.status === 'PENDING',
            run: (r) => decide('reject', r.id, 'revisions'),
          },
        ],
      }),
      adjustments: base({
        title: 'Payroll adjustments',
        singular: 'Adjustment',
        list: { path: '/api/v1/payroll/adjustments', paged: true },
        columns: [
          { key: 'payrollMonth', header: 'Month' },
          { key: 'employeeId', header: 'Employee', value: (r) => String(r.employeeId).slice(0, 8) },
          { key: 'type', header: 'Type' },
          { key: 'amount', header: 'Amount', type: 'money' },
          { key: 'description', header: 'Description' },
          { key: 'status', header: 'Status', type: 'status' },
        ],
        fields: [
          { key: 'employeeId', label: 'Employee', type: 'employee', required: true, full: true },
          { key: 'month', label: 'Payroll month', type: 'text', required: true, hint: 'YYYY-MM' },
          {
            key: 'type',
            label: 'Type',
            type: 'select',
            options: ['ARREARS', 'BONUS', 'INCENTIVE', 'REIMBURSEMENT', 'DEDUCTION', 'ADVANCE_RECOVERY'],
            required: true,
          },
          { key: 'amount', label: 'Amount', type: 'money', required: true },
          { key: 'description', label: 'Description', type: 'text', full: true },
        ],
        toPayload: (v) => ({ ...v, amount: Number(v.amount) }),
        create: { path: '/api/v1/payroll/adjustments' },
        remove: { path: (r) => `/api/v1/payroll/adjustments/${r.id}` },
      }),
      tax: base({
        title: 'Tax declarations pending review',
        singular: 'Declaration',
        canWrite: false,
        list: { path: '/api/v1/tax/declarations/pending-review' },
        columns: [
          { key: 'employeeName', header: 'Employee' },
          { key: 'financialYear', header: 'FY' },
          { key: 'regime', header: 'Regime' },
          { key: 'totalDeclared', header: 'Declared', type: 'money' },
          { key: 'status', header: 'Status', type: 'status' },
        ],
        rowActions: [
          {
            label: 'Send reminders',
            icon: 'notifications_active',
            run: async () => {
              await http.post('/api/v1/tax/reminders/run');
              return 'Reminders queued';
            },
          },
          {
            label: 'Status report',
            icon: 'bar_chart',
            run: async () => {
              const r: any = await http.get('/api/v1/tax/reports/status', { financialYear: fyNow });
              return (
                Object.entries(r.byStatus ?? {})
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(' · ') || 'No declarations'
              );
            },
          },
          {
            label: 'Start review',
            icon: 'rate_review',
            show: (r) => r.status === 'SUBMITTED',
            run: async (r) => {
              await http.post(`/api/v1/tax/declarations/${r.id}/start-review`);
              return 'Under review';
            },
          },
          {
            label: 'Approve',
            icon: 'check_circle',
            run: async (r) => {
              await http.post(`/api/v1/tax/declarations/${r.id}/approve`, { comment: null });
              return 'Approved';
            },
          },
          {
            label: 'Reject',
            icon: 'cancel',
            run: async (r) => {
              await http.post(`/api/v1/tax/declarations/${r.id}/reject`, { comment: 'Please correct and resubmit' });
              return 'Rejected';
            },
          },
        ],
      }),
      rules: base({
        title: 'Tax rules',
        singular: 'Rule',
        list: { path: '/api/v1/tax/rules' },
        columns: [
          { key: 'financialYear', header: 'FY' },
          { key: 'regime', header: 'Regime' },
          { key: 'standardDeduction', header: 'Std. deduction', type: 'money' },
          { key: 'rebateLimit', header: 'Rebate limit', type: 'money' },
          { key: 'cessPercent', header: 'Cess %' },
        ],
        fields: [
          { key: 'financialYear', label: 'Financial year', type: 'text', required: true },
          { key: 'regime', label: 'Regime', type: 'select', options: ['OLD', 'NEW'], required: true },
          { key: 'standardDeduction', label: 'Standard deduction', type: 'money' },
          { key: 'rebateLimit', label: 'Rebate limit', type: 'money' },
          { key: 'cessPercent', label: 'Cess %', type: 'number' },
        ],
        update: { path: (r) => `/api/v1/tax/rules/${r.id}` },
        create: { path: '/api/v1/tax/rules' },
        emptyHint: 'Tax slabs are configurable samples.',
      }),
      loans: base({
        title: 'Employee loans',
        singular: 'Loan',
        list: { path: '/api/v1/payroll/loans/employee/' + 'x' },
        columns: [],
        fields: [
          { key: 'employeeId', label: 'Employee', type: 'employee', required: true, full: true },
          { key: 'description', label: 'Description', type: 'text', full: true },
          { key: 'principal', label: 'Principal', type: 'money', required: true },
          { key: 'emi', label: 'EMI', type: 'money', required: true },
          { key: 'startMonth', label: 'Start month (YYYY-MM)', type: 'text', required: true },
        ],
        create: { path: '/api/v1/payroll/loans' },
      }),
    };
  }, [comps.data, http]);
  void structs;
  void toast;
  void lc;
  const tab = (id: string, label: string, element: React.ReactNode) => ({ id, label, element });
  return (
    <TabbedPage
      title="Payroll administration"
      subtitle="Processing, salary structures, statutory configuration, adjustments, tax review and reports (demo calculations)."
      tabs={[
        tab('runs', 'Payroll runs', <Runs />),
        tab('salaries', 'Salaries & revisions', <Salaries />),
        tab('revisions', 'Revision approvals', <CrudPage config={cfg.revisions} />),
        tab('adjustments', 'Adjustments & arrears', <CrudPage config={cfg.adjustments} />),
        tab('bonus', 'Bonus & incentives', <RecordWorkspace module="payroll-ext" collection="bonuses" />),
        tab('arrears', 'Arrears', <RecordWorkspace module="payroll-ext" collection="arrears" />),
        tab(
          'advances',
          'Advances & loans',
          <>
            <RecordWorkspace module="payroll-ext" collection="advances" />
            <div className="hrp-page" style={{ paddingTop: 0 }}>
              <h2>Create employee loan</h2>
              <CrudPage config={cfg.loans} />
            </div>
          </>
        ),
        tab('structures', 'Structures', <CrudPage config={cfg.structures} />),
        tab('components', 'Components', <CrudPage config={cfg.components} />),
        tab('config', 'Statutory config', <CrudPage config={cfg.config} />),
        tab('taxrules', 'Tax rules', <CrudPage config={cfg.rules} />),
        tab('taxreview', 'Tax review', <CrudPage config={cfg.tax} />),
        tab('proofs', 'Investment proofs', <Proofs />),
        tab('taxdocs', 'Tax documents & TDS', <TaxDocs />),
        tab('empslips', 'Employee payslips & loans', <EmployeePayslips />),
        tab(
          'form16',
          'Form 16 & letters',
          <>
            <RecordWorkspace module="payroll-ext" collection="form16" />
            <RecordWorkspace module="payroll-ext" collection="letters" />
          </>
        ),
        tab('reports', 'Reports', <Reports />),
      ]}
    />
  );
}
