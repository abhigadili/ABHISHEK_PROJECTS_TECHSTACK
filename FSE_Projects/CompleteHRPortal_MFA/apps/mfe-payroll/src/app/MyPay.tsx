import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import {
  CrudPage,
  DataTable,
  EmptyState,
  Icon,
  RecordWorkspace,
  StatCard,
  StatusChip,
  TabbedPage,
  DonutCard,
  BarCard,
  useHost,
  useHttp,
  useLocale,
  useT,
  useToast,
  useUser,
} from '@hrp/ui-react';
import type { CrudConfig } from '@hrp/api-contract';
import { bcp47 } from '@hrp/i18n';
import { download, fmtDate, fmtMoney } from '@hrp/utils';

const monthName = (m: string, lc: string) => {
  const [y, mo] = m.split('-').map(Number);
  return new Date(y, mo - 1, 1).toLocaleDateString(lc, { month: 'long', year: 'numeric' });
};
const fy = () => {
  const n = new Date();
  const y = n.getMonth() >= 3 ? n.getFullYear() : n.getFullYear() - 1;
  return `${y}-${String((y + 1) % 100).padStart(2, '0')}`;
};

function Payslips() {
  const http = useHttp();
  const toast = useToast();
  const lc = bcp47(useLocale());
  const q = useQuery({ queryKey: ['payslips-me'], queryFn: () => http.get<any[]>('/api/v1/payroll/payslips/me') });
  const [sel, setSel] = useState<any>(null);
  const entry = useQuery({
    queryKey: ['entry', sel?.entryId],
    enabled: !!sel,
    queryFn: () => http.get<any>(`/api/v1/payroll/entries/${sel.entryId}`),
  });
  const rows = q.data ?? [];
  const latest = rows.find((r) => Number(r.net) > 0) ?? rows[0];
  const get = async (p: any) => {
    download(
      await http.blob(`/api/v1/payroll/payslips/${p.id}/download`),
      p.fileName || `payslip-${p.payrollMonth}.pdf`
    );
    toast('info', 'Payslip downloaded');
  };
  const print = async (p: any) => {
    const b = await http.blob(`/api/v1/payroll/payslips/${p.id}/download`);
    const u = URL.createObjectURL(b);
    const w = window.open(u);
    w?.addEventListener('load', () => w.print());
  };
  return (
    <div className="hrp-page">
      <div className="hrp-grid cols-3">
        <StatCard label="Payslips" value={rows.length} icon="receipt_long" loading={q.isLoading} />
        <StatCard
          label="Latest net pay"
          value={latest ? fmtMoney(latest.net, lc) : '—'}
          hint={latest ? monthName(latest.payrollMonth, lc) : 'No payslip yet'}
          icon="payments"
          tone="success"
          loading={q.isLoading}
        />
        <StatCard
          label="Latest gross"
          value={latest ? fmtMoney(latest.gross, lc) : '—'}
          icon="trending_up"
          tone="info"
          loading={q.isLoading}
        />
      </div>
      <p className="hrp-muted" style={{ margin: 0 }}>
        <Icon name="info" size={16} /> Payroll figures are <strong>demo calculations</strong> using configurable
        statutory rules — verify before any real-world use.
      </p>
      <div className="hrp-grid main-side">
        <div className="hrp-card flush">
          <DataTable
            rows={rows}
            rowKey={(r) => r.id}
            loading={q.isFetching}
            error={q.error}
            onRetry={() => q.refetch()}
            onRowClick={setSel}
            emptyTitle="No payslips yet"
            emptyHint="Payslips appear after payroll is processed for you."
            columns={[
              { key: 'payrollMonth', header: 'Month', render: (r) => <strong>{monthName(r.payrollMonth, lc)}</strong> },
              { key: 'gross', header: 'Gross', align: 'right', render: (r) => fmtMoney(r.gross, lc) },
              { key: 'net', header: 'Net pay', align: 'right', render: (r) => <strong>{fmtMoney(r.net, lc)}</strong> },
              {
                key: 'a',
                header: '',
                align: 'right',
                render: (r) => (
                  <>
                    <Button
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        get(r);
                      }}
                      startIcon={<Icon name="download" />}
                    >
                      PDF
                    </Button>
                    <Button
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        print(r);
                      }}
                      startIcon={<Icon name="print" />}
                    >
                      Print
                    </Button>
                  </>
                ),
              },
            ]}
          />
        </div>
        <div className="hrp-card">
          <h2>
            <Icon name="description" />
            {sel ? monthName(sel.payrollMonth, lc) : 'Salary breakdown'}
          </h2>
          {!sel ? (
            <EmptyState icon="receipt" title="Select a payslip" hint="See earnings and deductions line by line." />
          ) : entry.isLoading ? (
            <div className="hrp-skeleton" style={{ height: 220 }} />
          ) : (
            entry.data && (
              <>
                <div className="hrp-muted" style={{ fontSize: 12, marginBottom: 8 }}>
                  Paid days {entry.data.paidDays}/{entry.data.workingDays} · LOP {entry.data.lopDays}
                </div>
                <table className="hrp-table">
                  <tbody>
                    {(entry.data.lines ?? []).map((l: any) => (
                      <tr key={l.id ?? l.componentCode}>
                        <td>{l.componentName ?? l.componentCode}</td>
                        <td
                          style={{
                            textAlign: 'right',
                            color: l.type === 'DEDUCTION' ? 'var(--hrp-danger)' : undefined,
                          }}
                        >
                          {l.type === 'DEDUCTION' ? '− ' : ''}
                          {fmtMoney(l.amount, lc)}
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td>
                        <strong>Gross</strong>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <strong>{fmtMoney(entry.data.gross, lc)}</strong>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <strong>Deductions</strong>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <strong>− {fmtMoney(entry.data.deductions, lc)}</strong>
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <strong>Net pay</strong>
                      </td>
                      <td style={{ textAlign: 'right', fontSize: 18 }}>
                        <strong>{fmtMoney(entry.data.net, lc)}</strong>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
}

function Salary() {
  const http = useHttp();
  const user = useUser();
  const lc = bcp47(useLocale());
  const id = user?.employeeId;
  const sum = useQuery({
    queryKey: ['salary-sum', id],
    enabled: !!id,
    queryFn: () => http.get<any>(`/api/v1/payroll/employees/${id}/salary-summary`),
    retry: false,
  });
  const sal = useQuery({
    queryKey: ['salary', id],
    enabled: !!id,
    queryFn: () => http.get<any>(`/api/v1/payroll/employees/${id}/salary`),
    retry: false,
  });
  const hist = useQuery({
    queryKey: ['salary-hist', id],
    enabled: !!id,
    queryFn: () => http.get<any[]>(`/api/v1/payroll/employees/${id}/salary/history`),
    retry: false,
  });
  const comps = useQuery({
    queryKey: ['structure', sal.data?.structureId],
    enabled: !!sal.data?.structureId,
    queryFn: () => http.get<any>(`/api/v1/payroll/structures/${sal.data.structureId}`),
  });
  const s = sum.data;
  const earn = (comps.data?.components ?? []).filter((c: any) => c.type === 'EARNING');
  return (
    <div className="hrp-page">
      {sum.error && (
        <EmptyState
          icon="lock"
          title="Salary details unavailable"
          hint="No salary has been assigned to you yet, or you lack access."
        />
      )}
      {s && (
        <>
          <div className="hrp-grid cols-4">
            <StatCard label="Annual CTC" value={fmtMoney(s.annualCtc, lc)} icon="account_balance" />
            <StatCard label="Monthly CTC" value={fmtMoney(s.monthlyCtc, lc)} icon="calendar_month" tone="info" />
            <StatCard
              label="YTD net pay"
              value={fmtMoney(s.ytdNet, lc)}
              hint={`${s.ytdMonths} month(s)`}
              icon="payments"
              tone="success"
            />
            <StatCard
              label="YTD deductions"
              value={fmtMoney(s.ytdDeductions, lc)}
              icon="remove_circle"
              tone="warning"
            />
          </div>
          <div className="hrp-grid cols-2">
            <div className="hrp-card">
              <h2>
                <Icon name="pie_chart" />
                Structure — {s.structureName}
              </h2>
              <DonutCard
                title=""
                height={240}
                data={earn.map((c: any) => ({
                  name: c.componentName ?? c.componentCode,
                  value: c.calcType?.startsWith('PERCENT') ? c.value : c.value,
                }))}
              />
              <p className="hrp-muted" style={{ marginBottom: 0 }}>
                Effective from {fmtDate(sal.data?.effectiveFrom, lc)} · status <StatusChip status={sal.data?.status} />
              </p>
            </div>
            <div className="hrp-card flush">
              <div style={{ padding: '16px 20px 0' }}>
                <h2>
                  <Icon name="history" />
                  Salary history & revisions
                </h2>
              </div>
              <DataTable
                rows={hist.data ?? []}
                rowKey={(r: any) => r.id}
                loading={hist.isLoading}
                columns={[
                  { key: 'effectiveFrom', header: 'From', render: (r: any) => fmtDate(r.effectiveFrom, lc) },
                  {
                    key: 'annualCtc',
                    header: 'Annual CTC',
                    align: 'right',
                    render: (r: any) => fmtMoney(r.annualCtc, lc),
                  },
                  { key: 'status', header: 'Status', render: (r: any) => <StatusChip status={r.status} /> },
                ]}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Tax() {
  const http = useHttp();
  const user = useUser();
  const toast = useToast();
  const qc = useQueryClient();
  const lc = bcp47(useLocale());
  const [year, setYear] = useState(fy());
  const id = user?.employeeId;
  const decl = useQuery({ queryKey: ['decl-me'], queryFn: () => http.get<any[]>('/api/v1/tax/declarations/me') });
  const comp = useQuery({
    queryKey: ['tax-comp', id, year],
    enabled: !!id,
    queryFn: () => http.get<any>('/api/v1/tax/computation', { employeeId: id, financialYear: year }),
    retry: false,
  });
  const stmt = useQuery({
    queryKey: ['tax-stmt', id, year],
    enabled: !!id,
    queryFn: () => http.get<any>('/api/v1/tax/statement', { employeeId: id, financialYear: year }),
    retry: false,
  });
  const cur = (decl.data ?? []).find((d) => d.financialYear === year);
  const [rows, setRows] = useState<{ section: string; description: string; declaredAmount: number }[] | null>(null);
  const [regime, setRegime] = useState('NEW');
  const edit =
    rows ??
    cur?.investments?.map((i: any) => ({
      section: i.section,
      description: i.description,
      declaredAmount: i.declaredAmount,
    })) ??
    [];
  const save = useMutation({
    mutationFn: () =>
      http.put('/api/v1/tax/declarations', {
        financialYear: year,
        regime: cur?.regime ?? regime,
        investments: edit.map((r: any) => ({ ...r, declaredAmount: Number(r.declaredAmount) || 0 })),
      }),
    onSuccess: () => {
      toast('success', 'Declaration saved');
      setRows(null);
      qc.invalidateQueries({ queryKey: ['decl-me'] });
    },
    onError: (e: any) => toast('error', e.message),
  });
  const submit = useMutation({
    mutationFn: () => http.post(`/api/v1/tax/declarations/${cur.id}/submit`),
    onSuccess: () => {
      toast('success', 'Submitted for review');
      qc.invalidateQueries({ queryKey: ['decl-me'] });
    },
    onError: (e: any) => toast('error', e.message),
  });
  const proof = async (inv: any, f: File) => {
    try {
      const fd = new FormData();
      fd.append('file', f);
      await http.upload(`/api/v1/tax/declarations/${cur.id}/investments/${inv.id}/proofs`, fd);
      toast('success', 'Proof uploaded');
      qc.invalidateQueries({ queryKey: ['decl-me'] });
    } catch (e: any) {
      toast('error', e.message);
    }
  };
  const editable = !cur || ['DRAFT', 'REJECTED'].includes(cur.status);
  const c = comp.data;
  return (
    <div className="hrp-page">
      <div className="hrp-row">
        <TextField
          select
          label="Financial year"
          value={year}
          onChange={(e) => {
            setYear(e.target.value);
            setRows(null);
          }}
          sx={{ width: 180 }}
        >
          {[
            fy(),
            `${Number(fy().slice(0, 4)) - 1}-${fy()
              .slice(2, 4)
              .replace(/.*/, (x) => String(Number(x) % 100))}`,
          ].map((y) => (
            <MenuItem key={y} value={y}>
              FY {y}
            </MenuItem>
          ))}
        </TextField>
        {cur && <StatusChip status={cur.status} />}
        <span className="hrp-spacer" />
        {editable && (
          <>
            <Button
              onClick={() => setRows([...edit, { section: '80C', description: '', declaredAmount: 0 }])}
              startIcon={<Icon name="add" />}
            >
              Add investment
            </Button>
            <Button variant="outlined" disabled={save.isPending} onClick={() => save.mutate()}>
              Save declaration
            </Button>
          </>
        )}
        {cur && editable && (
          <Button variant="contained" onClick={() => submit.mutate()} disabled={submit.isPending}>
            Submit
          </Button>
        )}
      </div>
      <div className="hrp-grid main-side">
        <div className="hrp-card">
          <h2>
            <Icon name="savings" />
            IT declaration & investment proofs
          </h2>
          {!cur && (
            <TextField
              select
              label="Tax regime"
              value={regime}
              onChange={(e) => setRegime(e.target.value)}
              sx={{ maxWidth: 220, mb: 2 }}
            >
              <MenuItem value="NEW">New regime</MenuItem>
              <MenuItem value="OLD">Old regime</MenuItem>
            </TextField>
          )}
          {cur?.reviewComment && <p className="hrp-muted">Reviewer: {cur.reviewComment}</p>}
          <table className="hrp-table">
            <thead>
              <tr>
                <th>Section</th>
                <th>Description</th>
                <th style={{ textAlign: 'right' }}>Declared</th>
                <th>Approved</th>
                <th>Proof</th>
              </tr>
            </thead>
            <tbody>
              {edit.map((r: any, i: number) => {
                const inv = cur?.investments?.[i];
                return (
                  <tr key={i}>
                    <td style={{ width: 110 }}>
                      {editable ? (
                        <TextField
                          value={r.section}
                          onChange={(e) =>
                            setRows(edit.map((x: any, k: number) => (k === i ? { ...x, section: e.target.value } : x)))
                          }
                        />
                      ) : (
                        r.section
                      )}
                    </td>
                    <td>
                      {editable ? (
                        <TextField
                          value={r.description ?? ''}
                          onChange={(e) =>
                            setRows(
                              edit.map((x: any, k: number) => (k === i ? { ...x, description: e.target.value } : x))
                            )
                          }
                        />
                      ) : (
                        r.description
                      )}
                    </td>
                    <td style={{ width: 150, textAlign: 'right' }}>
                      {editable ? (
                        <TextField
                          type="number"
                          value={r.declaredAmount}
                          onChange={(e) =>
                            setRows(
                              edit.map((x: any, k: number) => (k === i ? { ...x, declaredAmount: e.target.value } : x))
                            )
                          }
                        />
                      ) : (
                        fmtMoney(r.declaredAmount, lc)
                      )}
                    </td>
                    <td>{inv ? fmtMoney(inv.approvedAmount ?? 0, lc) : '—'}</td>
                    <td>
                      {inv ? (
                        <Button size="small" component="label" startIcon={<Icon name="upload_file" />}>
                          {inv.proofs?.length ? `${inv.proofs.length} file(s)` : 'Upload'}
                          <input
                            hidden
                            type="file"
                            onChange={(e) => e.target.files?.[0] && proof(inv, e.target.files[0])}
                          />
                        </Button>
                      ) : (
                        '—'
                      )}
                    </td>
                  </tr>
                );
              })}
              {!edit.length && (
                <tr>
                  <td colSpan={5}>
                    <EmptyState
                      icon="savings"
                      title="No investments declared"
                      hint="Add 80C, 80D, HRA and other declarations."
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="hrp-card">
          <h2>
            <Icon name="calculate" />
            Tax projection ({c?.regime ?? '—'} regime)
          </h2>
          {comp.isError ? (
            <EmptyState
              icon="calculate"
              title="Projection unavailable"
              hint="Needs an assigned salary and tax rules for the year."
            />
          ) : c ? (
            <table className="hrp-table">
              <tbody>
                {(
                  [
                    ['Gross income', c.grossIncome],
                    ['Standard deduction', -c.standardDeduction],
                    ['Other deductions', -(c.totalDeductions - c.standardDeduction)],
                    ['Taxable income', c.taxableIncome],
                    ['Slab tax', c.slabTax],
                    ['Rebate', -c.rebate],
                    ['Cess', c.cess],
                  ] as [string, number][]
                ).map(([l, v]) => (
                  <tr key={l}>
                    <td>{l}</td>
                    <td style={{ textAlign: 'right' }}>{fmtMoney(v, lc)}</td>
                  </tr>
                ))}
                <tr>
                  <td>
                    <strong>Total tax</strong>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <strong>{fmtMoney(c.totalTax, lc)}</strong>
                  </td>
                </tr>
              </tbody>
            </table>
          ) : (
            <div className="hrp-skeleton" style={{ height: 200 }} />
          )}
          <p className="hrp-muted" style={{ fontSize: 12 }}>
            Demo computation from configurable tax rules — not tax advice.
          </p>
        </div>
      </div>
      {stmt.data && (
        <div className="hrp-card flush">
          <div style={{ padding: '16px 20px 0' }}>
            <h2>
              <Icon name="description" />
              Income-tax statement — FY {year}
            </h2>
          </div>
          <DataTable
            rows={stmt.data.months ?? stmt.data.rows ?? []}
            rowKey={(r: any) => r.month}
            columns={[
              { key: 'month', header: 'Month' },
              { key: 'gross', header: 'Gross', align: 'right', render: (r: any) => fmtMoney(r.gross, lc) },
              {
                key: 'tds',
                header: 'TDS deducted',
                align: 'right',
                render: (r: any) => fmtMoney(r.tds ?? r.tdsDeducted, lc),
              },
            ]}
          />
        </div>
      )}
      <RecordWorkspace module="payroll-ext" collection="form16" title="Form 16" hideHeader />
    </div>
  );
}

function Loans() {
  const user = useUser();
  const cfg = useMemo<CrudConfig | null>(
    () =>
      user?.employeeId
        ? {
            title: 'Loans',
            singular: 'Loan',
            hideHeader: true,
            canWrite: false,
            list: { path: `/api/v1/payroll/loans/employee/${user.employeeId}` },
            columns: [
              { key: 'description', header: 'Loan' },
              { key: 'principal', header: 'Principal', type: 'money' },
              { key: 'emi', header: 'EMI', type: 'money' },
              { key: 'outstanding', header: 'Outstanding', type: 'money' },
              { key: 'startMonth', header: 'Start' },
              { key: 'status', header: 'Status', type: 'status' },
            ],
            fields: [],
            emptyHint: 'No loans.',
          }
        : null,
    [user]
  );
  return (
    <div>
      <div className="hrp-page" style={{ paddingBottom: 0 }}>
        <h2 style={{ margin: 0 }}>Loans (set up by payroll)</h2>
      </div>
      {cfg && <CrudPage config={cfg} />}
      <RecordWorkspace module="payroll-ext" collection="advances" title="Salary advances" />
      <RecordWorkspace module="payroll-ext" collection="repayment-schedules" hideHeader />
    </div>
  );
}

export function MyPay() {
  const t = useT();
  void useHost;
  void BarCard;
  return (
    <TabbedPage
      title={t('nav.myPay')}
      subtitle="Payslips, salary structure, tax declarations, loans and advances."
      tabs={[
        { id: 'payslips', label: 'Payslips', element: <Payslips /> },
        { id: 'salary', label: 'Salary', element: <Salary /> },
        { id: 'tax', label: 'Income tax', element: <Tax /> },
        { id: 'loans', label: 'Loans & advances', element: <Loans /> },
        {
          id: 'letters',
          label: 'Letters & statements',
          element: (
            <RecordWorkspace module="payroll-ext" collection="letters" title="Salary revision & bonus letters" />
          ),
        },
        {
          id: 'bonus',
          label: 'Bonus & incentives',
          element: <RecordWorkspace module="payroll-ext" collection="bonuses" />,
        },
      ]}
    />
  );
}
