import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { CrudPage, DataTable, FormDialog, Icon, StatusChip, useHttp, useToast, useUser } from '@hrp/ui-react';
import type { CrudConfig } from '@hrp/api-contract';

function Contacts({ c, onClose, write }: { c: any; onClose: () => void; write: boolean }) {
  const http = useHttp();
  const toast = useToast();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ['cust-contacts', c.id],
    queryFn: () => http.get<any[]>(`/api/v1/customers/${c.id}/contacts`),
  });
  const projects = useQuery({
    queryKey: ['cust-projects', c.id],
    queryFn: () =>
      http
        .get<any>('/api/v1/projects', { size: 100 })
        .then((p) => (p.content as any[]).filter((x) => x.customerId === c.id))
        .catch(() => []),
  });
  const [form, setForm] = useState<any | null>(null);
  return (
    <Dialog open onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {c.name}{' '}
        <span className="hrp-muted" style={{ fontSize: 14 }}>
          {c.code} · {c.industry}
        </span>
      </DialogTitle>
      <DialogContent dividers>
        <div className="hrp-row">
          <h3 style={{ margin: 0 }}>Contacts</h3>
          <span className="hrp-spacer" />
          {write && (
            <Button startIcon={<Icon name="add" />} onClick={() => setForm({})}>
              Add contact
            </Button>
          )}
        </div>
        <DataTable
          dense
          rows={q.data ?? []}
          rowKey={(r: any) => r.id}
          loading={q.isFetching}
          emptyTitle="No contacts"
          columns={[
            { key: 'name', header: 'Name' },
            { key: 'designation', header: 'Designation' },
            { key: 'email', header: 'Email' },
            { key: 'phone', header: 'Phone' },
            {
              key: 'primaryContact',
              header: 'Primary',
              render: (r: any) => (r.primaryContact ? <Icon name="check_circle" color="var(--hrp-success)" /> : ''),
            },
            {
              key: 'a',
              header: '',
              align: 'right',
              render: (r: any) =>
                write ? (
                  <>
                    <Button size="small" onClick={() => setForm(r)}>
                      Edit
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={async () => {
                        await http.del(`/api/v1/customers/${c.id}/contacts/${r.id}`);
                        toast('success', 'Contact removed');
                        qc.invalidateQueries({ queryKey: ['cust-contacts', c.id] });
                      }}
                    >
                      Remove
                    </Button>
                  </>
                ) : null,
            },
          ]}
        />
        <h3>Projects for this customer</h3>
        <DataTable
          dense
          rows={projects.data ?? []}
          rowKey={(r: any) => r.id}
          loading={projects.isFetching}
          emptyTitle="No projects"
          columns={[
            { key: 'code', header: 'Code' },
            { key: 'name', header: 'Project' },
            { key: 'status', header: 'Status', render: (r: any) => <StatusChip status={r.status} /> },
            { key: 'startDate', header: 'Start' },
            { key: 'endDate', header: 'End' },
          ]}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
      <FormDialog
        open={!!form}
        title={form?.id ? 'Edit contact' : 'New contact'}
        onClose={() => setForm(null)}
        defaults={form ?? {}}
        fields={[
          { key: 'name', label: 'Name', type: 'text', required: true },
          { key: 'designation', label: 'Designation', type: 'text' },
          { key: 'email', label: 'Email', type: 'email' },
          { key: 'phone', label: 'Phone', type: 'text' },
          { key: 'primaryContact', label: 'Primary contact', type: 'bool' },
        ]}
        onSubmit={async (v) => {
          form?.id
            ? await http.put(`/api/v1/customers/${c.id}/contacts/${form.id}`, v)
            : await http.post(`/api/v1/customers/${c.id}/contacts`, v);
          toast('success', 'Saved');
          setForm(null);
          qc.invalidateQueries({ queryKey: ['cust-contacts', c.id] });
        }}
      />
    </Dialog>
  );
}

export function Customers() {
  const user = useUser();
  const [sel, setSel] = useState<any>(null);
  const write = !!user?.roles.some((r) => ['HR_ADMIN', 'PROJECT_MANAGER', 'SUPER_ADMIN'].includes(r));
  const cfg: CrudConfig = {
    title: 'Customers',
    subtitle: 'Customer master, contacts and the projects delivered for them.',
    singular: 'Customer',
    canWrite: write,
    list: { path: '/api/v1/customers', paged: true },
    columns: [
      { key: 'code', header: 'Code' },
      { key: 'name', header: 'Customer' },
      { key: 'industry', header: 'Industry' },
      { key: 'billingEmail', header: 'Billing email' },
      { key: 'paymentTermsDays', header: 'Terms (days)' },
      { key: 'creditLimit', header: 'Credit limit', type: 'money' },
      { key: 'status', header: 'Status', type: 'status' },
    ],
    fields: [
      { key: 'code', label: 'Code', type: 'text', required: true },
      { key: 'name', label: 'Customer name', type: 'text', required: true },
      { key: 'industry', label: 'Industry', type: 'text' },
      { key: 'website', label: 'Website', type: 'text' },
      { key: 'billingEmail', label: 'Billing email', type: 'email' },
      { key: 'taxNumber', label: 'Tax number', type: 'text' },
      { key: 'paymentTermsDays', label: 'Payment terms (days)', type: 'number' },
      { key: 'creditLimit', label: 'Credit limit', type: 'money' },
      { key: 'status', label: 'Status', type: 'select', options: ['ACTIVE', 'INACTIVE'] },
      { key: 'billingAddress', label: 'Billing address', type: 'textarea', full: true },
      { key: 'notes', label: 'Notes', type: 'textarea', full: true },
    ],
    toPayload: (v) => ({
      ...v,
      paymentTermsDays: v.paymentTermsDays === '' ? null : Number(v.paymentTermsDays),
      creditLimit: v.creditLimit === '' ? null : v.creditLimit,
      status: v.status || 'ACTIVE',
    }),
    create: { path: '/api/v1/customers' },
    update: { path: (r) => `/api/v1/customers/${r.id}` },
    remove: { path: (r) => `/api/v1/customers/${r.id}` },
    rowActions: [
      {
        label: 'Contacts & projects',
        icon: 'contacts',
        run: async (r) => {
          setSel(r);
        },
      },
    ],
  };
  return (
    <>
      <CrudPage config={cfg} />
      {sel && <Contacts c={sel} write={write} onClose={() => setSel(null)} />}
    </>
  );
}
