import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { CrudPage, DataTable, FormDialog, Icon, TabbedPage, useHttp, useToast, useUser } from '@hrp/ui-react';
import type { CrudConfig } from '@hrp/api-contract';

function DeptTree() {
  const http = useHttp();
  const [sel, setSel] = useState<any>(null);
  const tree = useQuery({
    queryKey: ['dept-tree'],
    queryFn: () => http.get<any[]>('/api/v1/organization/departments/tree'),
  });
  const members = useQuery({
    queryKey: ['dept-members', sel?.id],
    enabled: !!sel,
    queryFn: () => http.get<any>(`/api/v1/organization/departments/${sel.id}/employees`),
  });
  const Row = ({ n, depth }: { n: any; depth: number }) => (
    <>
      <tr style={{ cursor: 'pointer' }} onClick={() => setSel(n)}>
        <td style={{ paddingLeft: 16 + depth * 24 }}>
          {depth ? '↳ ' : ''}
          <strong>{n.name}</strong> <span className="hrp-muted">{n.code}</span>
        </td>
        <td>{n.employeeCount}</td>
      </tr>
      {(n.children ?? []).map((c: any) => (
        <Row key={c.id} n={c} depth={depth + 1} />
      ))}
    </>
  );
  return (
    <div className="hrp-page">
      <div className="hrp-card flush">
        <table className="hrp-table">
          <thead>
            <tr>
              <th>Department hierarchy</th>
              <th>People</th>
            </tr>
          </thead>
          <tbody>
            {(tree.data ?? []).map((n) => (
              <Row key={n.id} n={n} depth={0} />
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={!!sel} onClose={() => setSel(null)} maxWidth="sm" fullWidth>
        <DialogTitle>{sel?.name} — members</DialogTitle>
        <DialogContent dividers>
          <DataTable
            dense
            rows={(members.data?.content ?? members.data ?? []) as any[]}
            rowKey={(r: any) => r.employeeId ?? r.id}
            loading={members.isFetching}
            columns={[
              { key: 'fullName', header: 'Employee' },
              {
                key: 'designation',
                header: 'Designation',
                render: (r: any) => r.designation ?? r.designationName ?? '',
              },
              { key: 'status', header: 'Status' },
            ]}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSel(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export function Structure() {
  const http = useHttp();
  const user = useUser();
  const toast = useToast();
  const [head, setHead] = useState<any>(null);
  const canWrite = !!user?.roles.some((r) => ['HR_ADMIN', 'SUPER_ADMIN'].includes(r));
  const ref = useQuery({
    queryKey: ['org-ref'],
    queryFn: async () => {
      const g = (p: string) =>
        http.get<any>(`/api/v1/organization/${p}`, { size: 200 }).then((r) => r.content as any[]);
      const [o, b, d, g2, l, grades] = await Promise.all([
        g('organizations'),
        g('business-units'),
        g('departments'),
        g('designations'),
        g('locations'),
        g('job-grades'),
      ]);
      return { o, b, d, g2, l, grades };
    },
  });
  const ch = (a: any[] | undefined, label: (x: any) => string) =>
    (a ?? []).map((x) => ({ value: x.id, label: label(x) }));
  const cfgs = useMemo(() => {
    const r = ref.data;
    const base = (c: Partial<CrudConfig>): CrudConfig =>
      ({
        hideHeader: true,
        canWrite,
        columns: [],
        fields: [],
        list: { path: '' },
        title: '',
        singular: '',
        ...c,
      } as CrudConfig);
    const crud = (path: string, extra: Partial<CrudConfig>) => ({
      list: { path: `/api/v1/organization/${path}`, paged: true },
      create: { path: `/api/v1/organization/${path}` },
      update: { path: (x: any) => `/api/v1/organization/${path}/${x.id}` },
      remove: { path: (x: any) => `/api/v1/organization/${path}/${x.id}` },
      ...extra,
    });
    return {
      company: base({
        ...crud('organizations', {
          columns: [
            { key: 'name', header: 'Company' },
            { key: 'legalName', header: 'Legal name' },
            { key: 'email', header: 'Email' },
            { key: 'phone', header: 'Phone' },
            { key: 'foundedOn', header: 'Founded', type: 'date' },
          ],
          fields: [
            { key: 'name', label: 'Name', type: 'text', required: true },
            { key: 'legalName', label: 'Legal name', type: 'text' },
            { key: 'registrationNumber', label: 'Registration no.', type: 'text' },
            { key: 'website', label: 'Website', type: 'text' },
            { key: 'email', label: 'Email', type: 'email' },
            { key: 'phone', label: 'Phone', type: 'text' },
            { key: 'foundedOn', label: 'Founded on', type: 'date' },
            { key: 'address', label: 'Address', type: 'textarea', full: true },
          ],
        }),
        title: 'Company',
        singular: 'Company',
      }),
      bu: base({
        ...crud('business-units', {
          columns: [
            { key: 'code', header: 'Code' },
            { key: 'name', header: 'Business unit' },
            { key: 'active', header: 'Active', type: 'bool' },
          ],
          fields: [
            {
              key: 'organizationId',
              label: 'Company',
              type: 'select',
              choices: ch(r?.o, (x) => x.name),
              required: true,
            },
            { key: 'code', label: 'Code', type: 'text', required: true },
            { key: 'name', label: 'Name', type: 'text', required: true },
            { key: 'headEmployeeId', label: 'Head', type: 'employee' },
            { key: 'active', label: 'Active', type: 'bool' },
          ],
          toPayload: (v: any) => ({ ...v, headEmployeeId: v.headEmployeeId || null, active: v.active !== false }),
        }),
        title: 'Business units',
        singular: 'Business unit',
      }),
      dept: base({
        ...crud('departments', {
          columns: [
            { key: 'code', header: 'Code' },
            { key: 'name', header: 'Department' },
            { key: 'costCenter', header: 'Cost center' },
            { key: 'employeeCount', header: 'People' },
            { key: 'active', header: 'Active', type: 'bool' },
          ],
          fields: [
            { key: 'code', label: 'Code', type: 'text', required: true },
            { key: 'name', label: 'Name', type: 'text', required: true },
            { key: 'businessUnitId', label: 'Business unit', type: 'select', choices: ch(r?.b, (x) => x.name) },
            { key: 'parentId', label: 'Parent department', type: 'select', choices: ch(r?.d, (x) => x.name) },
            { key: 'headEmployeeId', label: 'Head', type: 'employee' },
            { key: 'costCenter', label: 'Cost center', type: 'text' },
            { key: 'active', label: 'Active', type: 'bool' },
          ],
          toPayload: (v: any) => ({
            ...v,
            businessUnitId: v.businessUnitId || null,
            parentId: v.parentId || null,
            headEmployeeId: v.headEmployeeId || null,
            active: v.active !== false,
          }),
        }),
        title: 'Departments',
        singular: 'Department',
        rowActions: [
          {
            label: 'Set department head',
            icon: 'supervisor_account',
            run: async (r: any) => {
              setHead(r);
            },
          },
        ],
      }),
      desig: base({
        ...crud('designations', {
          columns: [
            { key: 'code', header: 'Code' },
            { key: 'title', header: 'Designation' },
            {
              key: 'grade',
              header: 'Job level',
              value: (x: any) => r?.grades.find((g) => g.id === x.jobGradeId)?.name ?? '',
            },
            { key: 'active', header: 'Active', type: 'bool' },
          ],
          fields: [
            { key: 'code', label: 'Code', type: 'text', required: true },
            { key: 'title', label: 'Title', type: 'text', required: true },
            {
              key: 'jobGradeId',
              label: 'Job level',
              type: 'select',
              choices: ch(r?.grades, (x) => `${x.code} — ${x.name}`),
            },
            { key: 'description', label: 'Description', type: 'textarea', full: true },
            { key: 'active', label: 'Active', type: 'bool' },
          ],
          toPayload: (v: any) => ({ ...v, jobGradeId: v.jobGradeId || null, active: v.active !== false }),
        }),
        title: 'Designations',
        singular: 'Designation',
      }),
      grades: base({
        ...crud('job-grades', {
          columns: [
            { key: 'code', header: 'Code' },
            { key: 'name', header: 'Job level' },
            { key: 'level', header: 'Level #' },
            { key: 'minSalary', header: 'Min', type: 'money' },
            { key: 'maxSalary', header: 'Max', type: 'money' },
          ],
          fields: [
            { key: 'code', label: 'Code', type: 'text', required: true },
            { key: 'name', label: 'Name', type: 'text', required: true },
            { key: 'level', label: 'Level #', type: 'number', required: true },
            { key: 'minSalary', label: 'Min salary', type: 'money' },
            { key: 'maxSalary', label: 'Max salary', type: 'money' },
          ],
          toPayload: (v: any) => ({
            ...v,
            level: Number(v.level),
            currency: 'INR',
            minSalary: v.minSalary === '' ? null : v.minSalary,
            maxSalary: v.maxSalary === '' ? null : v.maxSalary,
          }),
        }),
        title: 'Job levels',
        singular: 'Job level',
      }),
      loc: base({
        ...crud('locations', {
          columns: [
            { key: 'code', header: 'Code' },
            { key: 'name', header: 'Location' },
            { key: 'type', header: 'Type' },
            { key: 'city', header: 'City' },
            { key: 'state', header: 'State' },
            { key: 'active', header: 'Active', type: 'bool' },
          ],
          fields: [
            { key: 'code', label: 'Code', type: 'text', required: true },
            { key: 'name', label: 'Name', type: 'text', required: true },
            { key: 'type', label: 'Type', type: 'select', options: ['OFFICE', 'BRANCH', 'REMOTE', 'CLIENT_SITE'] },
            { key: 'addressLine', label: 'Address', type: 'text', full: true },
            { key: 'city', label: 'City', type: 'text' },
            { key: 'state', label: 'State', type: 'text' },
            { key: 'country', label: 'Country', type: 'text' },
            { key: 'postalCode', label: 'PIN code', type: 'text' },
            { key: 'timezone', label: 'Timezone', type: 'text' },
            { key: 'active', label: 'Active', type: 'bool' },
          ],
          toPayload: (v: any) => ({ ...v, active: v.active !== false }),
        }),
        title: 'Locations & branches',
        singular: 'Location',
      }),
    };
  }, [ref.data, canWrite]);
  return (
    <TabbedPage
      title="Organization structure"
      subtitle="Company, business units, departments, designations, job levels and branches."
      tabs={[
        {
          id: 'dept',
          label: 'Departments',
          element: (
            <>
              <CrudPage config={cfgs.dept} />
              <FormDialog
                open={!!head}
                title={`Head of ${head?.name ?? ''}`}
                onClose={() => setHead(null)}
                fields={[{ key: 'headEmployeeId', label: 'Head', type: 'employee', required: true, full: true }]}
                defaults={{ headEmployeeId: head?.headEmployeeId }}
                onSubmit={async (v) => {
                  await http.put(`/api/v1/organization/departments/${head.id}/head`, {
                    headEmployeeId: v.headEmployeeId,
                  });
                  toast('success', 'Department head updated');
                  setHead(null);
                }}
              />
            </>
          ),
        },
        { id: 'tree', label: 'Hierarchy', element: <DeptTree /> },
        { id: 'desig', label: 'Designations', element: <CrudPage config={cfgs.desig} /> },
        { id: 'grades', label: 'Job levels', element: <CrudPage config={cfgs.grades} /> },
        { id: 'loc', label: 'Locations & branches', element: <CrudPage config={cfgs.loc} /> },
        { id: 'bu', label: 'Business units', element: <CrudPage config={cfgs.bu} /> },
        { id: 'company', label: 'Company', element: <CrudPage config={cfgs.company} /> },
      ]}
    />
  );
}
