import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { BarCard, DonutCard, Icon, LineCard, PageHeader, StatCard, useHttp, useOrgRefs, useT } from '@hrp/ui-react';
import { recordsApi } from '@hrp/api-contract';
import { fmtMoney } from '@hrp/utils';
import { toPdf, toXlsx, type Table } from './export';

const months = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - (n - 1 - i));
    return d.toISOString().slice(0, 7);
  });
const age = (dob?: string) => (dob ? Math.floor((Date.now() - new Date(dob).getTime()) / 31557600000) : null);
const safe = async <T,>(p: Promise<T>, d: T): Promise<T> => {
  try {
    return await p;
  } catch {
    return d;
  }
};

export function Overview() {
  const http = useHttp();
  const t = useT();
  const org = useOrgRefs().data;
  const [range, setRange] = useState(6);
  const [dept, setDept] = useState('');
  const ms = useMemo(() => months(range), [range]);
  const emps = useQuery({
    queryKey: ['an-emps'],
    queryFn: async () => {
      const out: any[] = [];
      for (let p = 0; ; p++) {
        const r = await http.get<any>('/api/v1/employees', { page: p, size: 100 });
        out.push(...r.content);
        if (r.last) break;
      }
      return out;
    },
    retry: false,
  });
  const att = useQuery({
    queryKey: ['an-att', ms.join()],
    queryFn: () =>
      Promise.all(
        ms.map(async (m) => ({
          m,
          r: await safe(http.get<any>('/api/v1/reports/attendance', { month: m }), { rows: [] as any[] }),
        }))
      ),
  });
  const leave = useQuery({
    queryKey: ['an-leave'],
    queryFn: () =>
      safe(http.get<any>('/api/v1/reports/leave', { period: 'all' }), { rows: [] as any[], approvedDays: 0 }),
  });
  const pay = useQuery({
    queryKey: ['an-pay', ms.join()],
    queryFn: () =>
      Promise.all(
        ms.map(async (m) => ({
          m,
          r: await safe(http.get<any>('/api/v1/payroll/reports/monthly', { month: m }), null as any),
        }))
      ),
    retry: false,
  });
  const alloc = useQuery({
    queryKey: ['an-alloc'],
    queryFn: () => safe(http.get<any[]>('/api/v1/reports/project-allocation'), [] as any[]),
  });
  const jx = useQuery({
    queryKey: ['an-jx'],
    queryFn: () =>
      safe(http.get<any>('/api/v1/reports/employees/joining-exit', { year: new Date().getFullYear() }), null as any),
  });
  const rec = (m: string, c: string) =>
    useQuery({ queryKey: ['an-rec', m, c], queryFn: () => safe(recordsApi(http, m).stats(c), null as any) });
  const exp = rec('expenses', 'claims');
  const enr = rec('learning', 'enrollments');
  const srv = rec('engagement', 'survey-responses');
  const tkt = rec('helpdesk', 'tickets');
  const cand = rec('recruitment', 'candidates');
  const surveys = useQuery({
    queryKey: ['an-surveys'],
    queryFn: () =>
      safe(recordsApi(http, 'engagement').list('survey-responses', { size: 200 }), { content: [] as any[] } as any),
  });
  const rows = useMemo(() => (emps.data ?? []).filter((e) => !dept || e.departmentId === dept), [emps.data, dept]);
  const active = rows.filter((e) => e.status === 'ACTIVE' || e.status === 'ON_NOTICE');
  const left = rows.filter((e) => ['RESIGNED', 'TERMINATED'].includes(e.status));
  const yearAgo = Date.now() - 365 * 864e5;
  const joiners = rows.filter((e) => new Date(e.joiningDate).getTime() > yearAgo);
  const attrition = rows.length
    ? +((left.length / Math.max(1, (rows.length + active.length) / 2)) * 100).toFixed(1)
    : 0;
  const byDept = useMemo(() => {
    const m: Record<string, number> = {};
    active.forEach((e) => {
      const d = org?.departments[e.departmentId] ?? 'Other';
      m[d] = (m[d] ?? 0) + 1;
    });
    return Object.entries(m).map(([name, headcount]) => ({ name, headcount }));
  }, [active, org]);
  const gender = useMemo(() => {
    const m: Record<string, number> = {};
    active.forEach((e) => {
      const g = e.gender ?? 'UNDISCLOSED';
      m[g] = (m[g] ?? 0) + 1;
    });
    return Object.entries(m).map(([name, value]) => ({ name, value }));
  }, [active]);
  const ages = useMemo(() => {
    const b: Record<string, number> = { '<25': 0, '25-29': 0, '30-34': 0, '35-39': 0, '40+': 0 };
    active.forEach((e) => {
      const a = age(e.dateOfBirth);
      if (a === null) return;
      b[a < 25 ? '<25' : a < 30 ? '25-29' : a < 35 ? '30-34' : a < 40 ? '35-39' : '40+']++;
    });
    return Object.entries(b).map(([name, employees]) => ({ name, employees }));
  }, [active]);
  const joinTrend = ms.map((m) => ({
    name: m.slice(2),
    joiners: rows.filter((e) => String(e.joiningDate).startsWith(m)).length,
    exits: left.filter((e) => String(e.exitDate ?? '').startsWith(m)).length,
  }));
  const attTrend = (att.data ?? []).map(({ m, r }) => {
    const rs: any[] = r?.rows ?? [];
    const pr = rs.reduce((s, x) => s + (x.presentDays ?? 0), 0),
      ab = rs.reduce((s, x) => s + (x.absentDays ?? 0), 0),
      lv = rs.reduce((s, x) => s + (x.leaveDays ?? 0), 0);
    return { name: m.slice(2), present: pr, absent: ab, leave: lv };
  });
  const payTrend = (pay.data ?? [])
    .filter((x) => x.r)
    .map(({ m, r }) => ({ name: m.slice(2), gross: r.totalGross, net: r.totalNet, avgNet: r.averageNet }));
  const leaveByType: Record<string, number> = {};
  (leave.data?.rows ?? []).forEach((x: any) => {
    const k = x.leaveTypeName ?? x.leaveType ?? 'Leave';
    leaveByType[k] = (leaveByType[k] ?? 0) + (x.days ?? x.approvedDays ?? 0);
  });
  const scores = (surveys.data?.content ?? []).map((r: any) => Number(r.data?.score)).filter(Boolean);
  const eng = scores.length ? +(scores.reduce((a: number, b: number) => a + b, 0) / scores.length).toFixed(2) : 0;
  const expByCat = (exp.data?.byCategory ?? []).map((c: any) => ({ name: c.key.replace(/_/g, ' '), amount: c.amount }));
  const expByMonth = (exp.data?.byMonth ?? []).map((c: any) => ({
    name: c.key.slice(2),
    amount: c.amount,
    claims: c.count,
  }));
  const completion = enr.data?.total
    ? Math.round(((enr.data.byStatus.find((b: any) => b.status === 'COMPLETED')?.count ?? 0) / enr.data.total) * 100)
    : 0;
  const order = ['APPLIED', 'SCREENING', 'TECHNICAL', 'HR_ROUND', 'SELECTED', 'OFFERED', 'HIRED'];
  const funnel = order.map((s, i) => ({
    name: s.replace('_', ' '),
    candidates: (cand.data?.byStatus ?? [])
      .filter((b: any) => order.indexOf(b.status) >= i || (b.status === 'OFFER_ACCEPTED' && i <= 5))
      .reduce((a: number, b: any) => a + b.count, 0),
  }));
  const loading = emps.isLoading;
  const tables = (): Table[] => [
    {
      name: 'KPIs',
      columns: ['Metric', 'Value'],
      rows: [
        ['Total employees', rows.length],
        ['Active', active.length],
        ['Inactive/left', left.length],
        ['New joiners (12m)', joiners.length],
        ['Attrition %', attrition],
        ['Retention %', +(100 - attrition).toFixed(1)],
        ['Avg engagement (1-5)', eng],
        ['Training completion %', completion],
      ],
    },
    {
      name: 'Headcount by department',
      columns: ['Department', 'Headcount'],
      rows: byDept.map((d) => [d.name, d.headcount]),
    },
    { name: 'Gender', columns: ['Gender', 'Count'], rows: gender.map((g) => [g.name, g.value]) },
    { name: 'Age distribution', columns: ['Band', 'Employees'], rows: ages.map((a) => [a.name, a.employees]) },
    {
      name: 'Joiners vs exits',
      columns: ['Month', 'Joiners', 'Exits'],
      rows: joinTrend.map((j) => [j.name, j.joiners, j.exits]),
    },
    {
      name: 'Attendance',
      columns: ['Month', 'Present', 'Absent', 'Leave'],
      rows: attTrend.map((a) => [a.name, a.present, a.absent, a.leave]),
    },
    { name: 'Payroll cost', columns: ['Month', 'Gross', 'Net'], rows: payTrend.map((p) => [p.name, p.gross, p.net]) },
    {
      name: 'Expenses by category',
      columns: ['Category', 'Amount'],
      rows: expByCat.map((e: any) => [e.name, e.amount]),
    },
  ];
  return (
    <div className="hrp-page">
      <PageHeader
        title={t('nav.overview')}
        subtitle="Workforce, attendance, leave, payroll, hiring, learning, engagement and expense analytics — live from the backend."
        actions={
          <>
            <TextField
              select
              label="Department"
              value={dept}
              onChange={(e) => setDept(e.target.value)}
              sx={{ width: 220 }}
              InputLabelProps={{ shrink: true }}
              SelectProps={{ displayEmpty: true }}
            >
              <MenuItem value="">All departments</MenuItem>
              {(org?.departmentList ?? []).map((d: any) => (
                <MenuItem key={d.id} value={d.id}>
                  {d.name}
                </MenuItem>
              ))}
            </TextField>
            <ToggleButtonGroup size="small" exclusive value={range} onChange={(_, v) => v && setRange(v)}>
              <ToggleButton value={3}>3M</ToggleButton>
              <ToggleButton value={6}>6M</ToggleButton>
              <ToggleButton value={12}>12M</ToggleButton>
            </ToggleButtonGroup>
            <Button
              variant="outlined"
              startIcon={<Icon name="table_view" />}
              onClick={() => toXlsx(tables(), `hr-analytics-${new Date().toISOString().slice(0, 10)}.xlsx`)}
            >
              Excel
            </Button>
            <Button
              variant="outlined"
              startIcon={<Icon name="picture_as_pdf" />}
              onClick={() => toPdf('HR analytics report', tables(), 'hr-analytics.pdf')}
            >
              PDF
            </Button>
          </>
        }
      />
      {emps.isError && (
        <div className="hrp-card hrp-muted">
          Employee-level analytics require HR access; showing module-level analytics only.
        </div>
      )}
      <div className="hrp-grid cols-4">
        <StatCard label="Total employees" value={rows.length} icon="groups" loading={loading} />
        <StatCard
          label="Active"
          value={active.length}
          icon="how_to_reg"
          tone="success"
          loading={loading}
          hint={`${left.length} inactive / left`}
        />
        <StatCard label="New joiners (12 mo)" value={joiners.length} icon="person_add" tone="info" loading={loading} />
        <StatCard
          label="Attrition rate"
          value={`${attrition}%`}
          icon="trending_down"
          tone="warning"
          loading={loading}
          hint={`Retention ${(100 - attrition).toFixed(1)}%`}
        />
        <StatCard
          label="Engagement (avg 1-5)"
          value={eng || '—'}
          icon="mood"
          tone="success"
          hint={`${scores.length} survey responses`}
        />
        <StatCard
          label="Training completion"
          value={`${completion}%`}
          icon="school"
          tone="info"
          hint={`${enr.data?.total ?? 0} enrolments`}
        />
        <StatCard
          label="Open helpdesk tickets"
          value={(tkt.data?.byStatus ?? [])
            .filter((b: any) => !['CLOSED', 'RESOLVED'].includes(b.status))
            .reduce((a: number, b: any) => a + b.count, 0)}
          icon="support_agent"
          tone="warning"
        />
        <StatCard
          label="Expense claims"
          value={fmtMoney(exp.data?.totalAmount ?? 0)}
          icon="receipt_long"
          hint={`${exp.data?.total ?? 0} claims`}
        />
      </div>
      <div className="hrp-grid cols-2">
        <BarCard
          title="Department-wise headcount"
          data={byDept}
          series={[{ key: 'headcount', label: 'Headcount' }]}
          loading={loading}
        />
        <DonutCard title="Gender distribution" data={gender} loading={loading} />
        <BarCard
          title="Employee age distribution"
          data={ages}
          series={[{ key: 'employees', label: 'Employees' }]}
          loading={loading}
        />
        <LineCard
          title="Joiners vs exits / turnover trend"
          data={joinTrend}
          series={[
            { key: 'joiners', label: 'Joiners' },
            { key: 'exits', label: 'Exits' },
          ]}
          loading={loading}
        />
        <LineCard
          title="Attendance trend"
          subtitle="Company-wide days by month"
          area
          data={attTrend}
          series={[
            { key: 'present', label: 'Present' },
            { key: 'leave', label: 'Leave' },
            { key: 'absent', label: 'Absent' },
          ]}
          loading={att.isLoading}
        />
        <BarCard
          title="Absenteeism by month"
          data={attTrend}
          series={[{ key: 'absent', label: 'Absent days' }]}
          loading={att.isLoading}
        />
        <DonutCard
          title="Leave utilization by type (approved days)"
          data={Object.entries(leaveByType).map(([name, value]) => ({ name, value }))}
          loading={leave.isLoading}
        />
        <LineCard
          title="Payroll cost analysis"
          data={payTrend}
          series={[
            { key: 'gross', label: 'Gross' },
            { key: 'net', label: 'Net' },
          ]}
          loading={pay.isLoading}
        />
        <BarCard
          title="Project resource utilization (avg allocation %)"
          horizontal
          data={(alloc.data ?? []).map((p: any) => ({
            name: p.projectName,
            avg: p.averagePercent,
            people: p.employees,
          }))}
          series={[{ key: 'avg', label: 'Average allocation %' }]}
          loading={alloc.isLoading}
        />
        <BarCard
          title="Recruitment funnel"
          horizontal
          data={funnel}
          series={[{ key: 'candidates' }]}
          loading={cand.isLoading}
        />
        <BarCard
          title="Expense analysis by category"
          data={expByCat}
          series={[{ key: 'amount', label: 'Amount (INR)' }]}
          loading={exp.isLoading}
        />
        <LineCard
          title="Expense trend"
          data={expByMonth}
          series={[{ key: 'amount', label: 'Amount' }]}
          loading={exp.isLoading}
        />
        <DonutCard
          title="Helpdesk tickets by status"
          data={(tkt.data?.byStatus ?? []).map((b: any) => ({ name: b.status, value: b.count }))}
          loading={tkt.isLoading}
        />
        <BarCard
          title="Engagement survey scores"
          data={[1, 2, 3, 4, 5].map((s) => ({
            name: `${s}★`,
            responses: scores.filter((x: number) => Math.round(x) === s).length,
          }))}
          series={[{ key: 'responses' }]}
          loading={surveys.isLoading}
        />
      </div>
      {jx.data && (
        <div className="hrp-card">
          <strong>{jx.data.year}</strong> — joiners {jx.data.totalJoiners}, leavers {jx.data.totalLeavers}, net change{' '}
          {jx.data.netChange}
        </div>
      )}
    </div>
  );
}
