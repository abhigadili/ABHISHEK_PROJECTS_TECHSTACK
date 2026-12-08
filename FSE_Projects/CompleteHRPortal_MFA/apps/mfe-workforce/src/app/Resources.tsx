import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import LinearProgress from '@mui/material/LinearProgress';
import { BarCard, DataTable, DonutCard, StatCard, TabbedPage, useHttp, useOrgRefs } from '@hrp/ui-react';

function Utilization() {
  const http = useHttp();
  const org = useOrgRefs().data;
  const dir = useQuery({
    queryKey: ['res-dir'],
    queryFn: () =>
      http
        .get<any>('/api/v1/employees/directory', { size: 200 })
        .then((r) => (r.content as any[]).filter((e) => e.status === 'ACTIVE')),
  });
  const sum = useQuery({
    queryKey: ['res-sum', dir.data?.length],
    enabled: !!dir.data,
    queryFn: async () =>
      Promise.all(
        (dir.data as any[]).map(async (e) => {
          try {
            const s = await http.get<any>(`/api/v1/projects/employees/${e.id}/allocation-summary`);
            return {
              ...e,
              total: Number(s.totalPercent),
              available: Number(s.availablePercent),
              projects: s.allocations ?? [],
            };
          } catch {
            return { ...e, total: 0, available: 100, projects: [] };
          }
        })
      ),
  });
  const rows = sum.data ?? [];
  const bench = rows.filter((r) => r.total === 0);
  const partial = rows.filter((r) => r.total > 0 && r.total < 100);
  const full = rows.filter((r) => r.total >= 100);
  const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.total, 0) / rows.length) : 0;
  const byDept = useMemo(() => {
    const m: Record<string, { n: number; t: number }> = {};
    rows.forEach((r) => {
      const d = org?.departments[r.departmentId] ?? 'Other';
      m[d] ??= { n: 0, t: 0 };
      m[d].n++;
      m[d].t += r.total;
    });
    return Object.entries(m).map(([name, v]) => ({ name, utilization: Math.round(v.t / v.n) }));
  }, [rows, org]);
  return (
    <div className="hrp-page">
      <div className="hrp-grid cols-4">
        <StatCard label="Average utilization" value={`${avg}%`} icon="speed" loading={sum.isLoading} />
        <StatCard label="On bench (0%)" value={bench.length} icon="event_seat" tone="warning" loading={sum.isLoading} />
        <StatCard label="Partially allocated" value={partial.length} icon="pie_chart" tone="info" />
        <StatCard label="Fully allocated" value={full.length} icon="verified" tone="success" />
      </div>
      <div className="hrp-grid cols-2">
        <DonutCard
          title="Allocation status"
          data={[
            { name: 'Bench', value: bench.length },
            { name: 'Partial', value: partial.length },
            { name: 'Full', value: full.length },
          ]}
          loading={sum.isLoading}
        />
        <BarCard
          title="Utilization by department (%)"
          data={byDept}
          series={[{ key: 'utilization', label: 'Utilization %' }]}
          loading={sum.isLoading}
        />
      </div>
      <div className="hrp-card flush">
        <DataTable
          rows={[...rows].sort((a, b) => a.total - b.total)}
          rowKey={(r: any) => r.id}
          loading={sum.isFetching}
          columns={[
            { key: 'fullName', header: 'Employee', render: (r: any) => <strong>{r.fullName}</strong> },
            { key: 'dept', header: 'Department', render: (r: any) => org?.departments[r.departmentId] ?? '' },
            { key: 'desig', header: 'Designation', render: (r: any) => org?.designations[r.designationId] ?? '' },
            {
              key: 'total',
              header: 'Allocated',
              render: (r: any) => (
                <div style={{ minWidth: 140 }}>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(100, r.total)}
                    color={r.total >= 100 ? 'success' : r.total === 0 ? 'warning' : 'primary'}
                    sx={{ height: 7, borderRadius: 4 }}
                  />
                  <small>
                    {r.total}% · {r.available}% free
                  </small>
                </div>
              ),
            },
            {
              key: 'projects',
              header: 'Projects',
              render: (r: any) =>
                r.projects.map((p: any) => p.projectCode).join(', ') || <span className="hrp-chip warning">Bench</span>,
            },
          ]}
        />
      </div>
    </div>
  );
}

function SkillsMatch() {
  const http = useHttp();
  const skills = useQuery({
    queryKey: ['res-skills'],
    queryFn: () =>
      http
        .get<any>('/api/v1/learning/skills', { size: 200 })
        .then((r) => r.content as any[])
        .catch(() => [] as any[]),
  });
  const by: Record<string, any[]> = {};
  (skills.data ?? []).forEach((s) => {
    (by[s.title] ??= []).push(s);
  });
  return (
    <div className="hrp-page">
      <div className="hrp-card flush">
        <div style={{ padding: '16px 20px 0' }}>
          <h2>Skills-based resource finder</h2>
          <p className="hrp-muted">
            Who has which skill, at what level — use it to staff projects and fill bench capacity.
          </p>
        </div>
        <DataTable
          rows={Object.entries(by).map(([skill, list]) => ({ skill, list }))}
          rowKey={(r: any) => r.skill}
          loading={skills.isLoading}
          emptyTitle="No skills recorded"
          emptyHint="Employees add skills under My Profile → Skills & certifications."
          columns={[
            { key: 'skill', header: 'Skill', render: (r: any) => <strong>{r.skill}</strong> },
            { key: 'n', header: 'People', render: (r: any) => r.list.length },
            {
              key: 'who',
              header: 'Employees (level)',
              render: (r: any) =>
                r.list
                  .sort((a: any, b: any) => Number(b.data?.level) - Number(a.data?.level))
                  .map((s: any) => `${s.ownerName} (${s.data?.level ?? '-'})`)
                  .join(' · '),
            },
          ]}
        />
      </div>
    </div>
  );
}

export function Resources() {
  return (
    <TabbedPage
      title="Resources & bench"
      subtitle="Utilization, bench management, skills-based allocation and customer-wise mapping."
      tabs={[
        { id: 'util', label: 'Utilization & bench', element: <Utilization /> },
        { id: 'skills', label: 'Skills match', element: <SkillsMatch /> },
      ]}
    />
  );
}
