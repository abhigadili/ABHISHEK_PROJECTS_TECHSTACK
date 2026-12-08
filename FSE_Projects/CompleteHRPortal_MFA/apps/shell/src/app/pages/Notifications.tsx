import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { DataTable, Icon, PageHeader, useT } from '@hrp/ui-react';
import { fmtDateTime } from '@hrp/utils';
import { http } from '../session';

export function NotificationsPage() {
  const t = useT();
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const q = useQuery({
    queryKey: ['notif-page', page, size],
    queryFn: () =>
      http
        .get<any>('/api/v1/notifications/history', { page, size })
        .catch(() => http.get<any>('/api/v1/notifications/me', { page, size })),
    placeholderData: (p) => p,
  });
  const inval = () => {
    qc.invalidateQueries({ queryKey: ['notif-page'] });
    qc.invalidateQueries({ queryKey: ['notif-count'] });
  };
  const readAll = useMutation({ mutationFn: () => http.post('/api/v1/notifications/read-all'), onSuccess: inval });
  const readOne = useMutation({
    mutationFn: (id: string) => http.patch(`/api/v1/notifications/${id}/read`),
    onSuccess: inval,
  });
  const rows = (q.data?.content ?? []).filter((n: any) => filter === 'all' || (!n.readAt && n.status !== 'READ'));
  return (
    <div className="hrp-page">
      <PageHeader
        title={t('nav.notifications')}
        actions={
          <>
            <ToggleButtonGroup size="small" exclusive value={filter} onChange={(_, v) => v && setFilter(v)}>
              <ToggleButton value="all">{t('common.all')}</ToggleButton>
              <ToggleButton value="unread">Unread</ToggleButton>
            </ToggleButtonGroup>
            <Button onClick={() => readAll.mutate()} startIcon={<Icon name="done_all" />}>
              {t('header.markAllRead')}
            </Button>
          </>
        }
      />
      <div className="hrp-card flush">
        <DataTable
          rows={rows}
          rowKey={(r: any) => r.id}
          total={q.data?.totalElements}
          page={page}
          size={size}
          onPage={setPage}
          onSize={setSize}
          loading={q.isFetching}
          error={q.error}
          onRetry={() => q.refetch()}
          onRowClick={(r: any) => {
            if (!r.readAt && r.status !== 'READ') readOne.mutate(r.id);
          }}
          columns={[
            {
              key: 'u',
              header: '',
              width: 30,
              render: (r: any) => (
                <Icon
                  name="circle"
                  size={10}
                  color={!r.readAt && r.status !== 'READ' ? 'var(--hrp-primary)' : 'transparent'}
                />
              ),
            },
            { key: 'subject', header: 'Subject', render: (r: any) => <strong>{r.subject}</strong> },
            { key: 'body', header: 'Message', render: (r: any) => r.body },
            {
              key: 'type',
              header: 'Type',
              render: (r: any) => <span className="hrp-chip">{String(r.type ?? '').replace(/_/g, ' ')}</span>,
            },
            { key: 'createdAt', header: 'When', render: (r: any) => fmtDateTime(r.createdAt) },
          ]}
        />
      </div>
    </div>
  );
}
