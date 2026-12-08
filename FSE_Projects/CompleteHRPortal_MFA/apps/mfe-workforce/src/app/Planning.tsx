import { useQuery } from '@tanstack/react-query';
import { BarCard, DonutCard, RecordWorkspace, StatCard, TabbedPage, useHttp } from '@hrp/ui-react';
import { recordsApi } from '@hrp/api-contract';

function Headcount() {
  const http = useHttp();
  const hc = useQuery({
    queryKey: ['wf-hc'],
    queryFn: () => http.get<any[]>('/api/v1/organization/departments/headcount'),
  });
  const plans = useQuery({
    queryKey: ['wf-plans'],
    queryFn: () =>
      recordsApi(http, 'workforce')
        .list('headcount-plans', { size: 100 })
        .catch(() => ({ content: [] as any[] })),
  });
  const span = useQuery({
    queryKey: ['wf-span'],
    queryFn: () => http.get<any[]>('/api/v1/employees/analytics/span-of-control').catch(() => [] as any[]),
  });
  const status = useQuery({
    queryKey: ['wf-status'],
    queryFn: () => http.get<any>('/api/v1/employees/analytics/headcount').catch(() => null),
  });
  const planned: Record<string, number> = {};
  (plans.data?.content ?? []).forEach((p: any) => {
    if (p.status !== 'CLOSED')
      planned[p.category] = Math.max(planned[p.category] ?? 0, Number(p.data?.plannedHeadcount ?? 0));
  });
  const rows = (hc.data ?? []).map((d: any) => ({
    name: d.departmentName,
    current: d.headcount,
    planned: planned[d.departmentName] ?? d.headcount,
  }));
  const total = rows.reduce((s, r) => s + r.current, 0);
  const plan = rows.reduce((s, r) => s + r.planned, 0);
  return (
    <div className="hrp-page">
      <div className="hrp-grid cols-4">
        <StatCard label="Current headcount" value={total} icon="groups" loading={hc.isLoading} />
        <StatCard label="Planned headcount" value={plan} icon="insights" tone="info" />
        <StatCard label="Net hiring need" value={Math.max(0, plan - total)} icon="person_add" tone="warning" />
        <StatCard label="Departments" value={rows.length} icon="apartment" tone="success" />
      </div>
      <div className="hrp-grid cols-2">
        <BarCard
          title="Department-wise workforce: current vs planned"
          data={rows}
          series={[
            { key: 'current', label: 'Current' },
            { key: 'planned', label: 'Planned' },
          ]}
          loading={hc.isLoading}
        />
        <DonutCard
          title="Employee strength by status"
          data={Object.entries(status.data?.byStatus ?? status.data ?? {})
            .filter(([, v]) => typeof v === 'number')
            .map(([name, value]) => ({ name, value: value as number }))}
          loading={status.isLoading}
        />
        <BarCard
          title="Span of control (direct reports per manager)"
          horizontal
          data={(span.data ?? []).slice(0, 8).map((m: any) => ({
            name: m.managerName ?? m.fullName ?? String(m.managerId).slice(0, 6),
            reports: m.directReports ?? m.span,
          }))}
          series={[{ key: 'reports', label: 'Direct reports' }]}
          loading={span.isLoading}
        />
      </div>
    </div>
  );
}

export function Planning() {
  return (
    <TabbedPage
      title="Workforce planning"
      subtitle="Headcount plans, transfers, internal movements, promotions and role changes."
      tabs={[
        { id: 'overview', label: 'Strength & headcount', element: <Headcount /> },
        {
          id: 'headcount',
          label: 'Headcount plans',
          element: <RecordWorkspace module="workforce" collection="headcount-plans" hideHeader />,
        },
        {
          id: 'plans',
          label: 'Workforce plans',
          element: <RecordWorkspace module="workforce" collection="workforce-plans" hideHeader />,
        },
        {
          id: 'transfers',
          label: 'Transfers',
          element: <RecordWorkspace module="workforce" collection="transfers" hideHeader />,
        },
        {
          id: 'movements',
          label: 'Internal movements',
          element: <RecordWorkspace module="workforce" collection="movements" hideHeader />,
        },
        {
          id: 'promotions',
          label: 'Promotions',
          element: <RecordWorkspace module="workforce" collection="promotions" hideHeader />,
        },
        {
          id: 'roles',
          label: 'Role changes',
          element: <RecordWorkspace module="workforce" collection="role-changes" hideHeader />,
        },
      ]}
    />
  );
}
