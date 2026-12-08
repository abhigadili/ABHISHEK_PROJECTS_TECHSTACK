import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import { Icon, PageHeader, SkeletonRows, EmptyState, StatusChip, Chip, useT } from '@hrp/ui-react';
import { fmtDate } from '@hrp/utils';
import { http } from '../session';

interface Task {
  id: string;
  kind: string;
  icon: string;
  title: string;
  sub?: string;
  due?: string;
  to: string;
  status?: string;
}
const safe = async <T,>(p: Promise<T>): Promise<T | null> => {
  try {
    return await p;
  } catch {
    return null;
  }
};

/** Centralised task inbox: everything waiting for the signed-in user across all modules. */
async function loadTasks(): Promise<Task[]> {
  const rec = (mod: string, c: string) => safe(http.get<any>(`/api/v1/${mod}/${c}`, { scope: 'assigned', size: 20 }));
  const [leaves, ts, corr, wfh, claims, assets, learn, tickets, od, ot, comp, sl, onb, ints, cancel] =
    await Promise.all([
      safe(http.get<any>('/api/v1/leaves/approvals/pending', { size: 20 })),
      safe(http.get<any>('/api/v1/timesheets/approvals/pending', { size: 20 })),
      safe(http.get<any>('/api/v1/attendance/corrections/pending', { size: 20 })),
      safe(http.get<any>('/api/v1/attendance/wfh/pending', { size: 20 })),
      rec('expenses', 'claims'),
      rec('assets', 'requests'),
      rec('learning', 'enrollments'),
      rec('helpdesk', 'tickets'),
      rec('time', 'on-duty'),
      rec('time', 'overtime'),
      rec('time', 'comp-off'),
      rec('time', 'short-leave'),
      rec('onboarding', 'tasks'),
      rec('recruitment', 'interviews'),
      safe(http.get<any>('/api/v1/leaves/cancellation-requests', { size: 20 })),
    ]);
  const out: Task[] = [];
  const arr = (x: any) => (Array.isArray(x) ? x : x?.content ?? []);
  arr(leaves).forEach((l: any) =>
    out.push({
      id: l.id,
      kind: 'Leave approval',
      icon: 'beach_access',
      title: `${l.employeeName ?? l.employeeId ?? 'Employee'} · ${l.leaveTypeName ?? l.leaveTypeCode ?? 'Leave'}`,
      sub: `${l.startDate} → ${l.endDate}`,
      to: '/tl/leave?tab=approvals',
      status: l.status,
    })
  );
  arr(cancel).forEach((l: any) =>
    out.push({
      id: 'c' + l.id,
      kind: 'Leave cancellation',
      icon: 'event_busy',
      title: `${l.employeeName ?? l.employeeId ?? 'Employee'} requests cancellation`,
      sub: `${l.startDate} → ${l.endDate}`,
      to: '/tl/leave?tab=approvals',
      status: l.status,
    })
  );
  arr(ts).forEach((x: any) =>
    out.push({
      id: x.id,
      kind: 'Timesheet approval',
      icon: 'timer',
      title: `${x.employeeName ?? x.employeeId ?? 'Employee'} · week ${x.weekStart ?? ''}`,
      sub: `${x.totalHours ?? ''} h`,
      to: '/tl/timesheets?tab=approvals',
      status: x.status,
    })
  );
  arr(corr).forEach((x: any) =>
    out.push({
      id: x.id,
      kind: 'Attendance correction',
      icon: 'fingerprint',
      title: `${x.employeeName ?? x.employeeId ?? 'Employee'} · ${x.date ?? x.attendanceDate ?? ''}`,
      sub: x.reason,
      to: '/tl/attendance?tab=approvals',
      status: x.status,
    })
  );
  arr(wfh).forEach((x: any) =>
    out.push({
      id: x.id,
      kind: 'Work-from-home',
      icon: 'home_work',
      title: `${x.employeeName ?? x.employeeId ?? 'Employee'} · ${x.date ?? x.startDate ?? ''}`,
      sub: x.reason,
      to: '/tl/attendance?tab=approvals',
      status: x.status,
    })
  );
  const R = (data: any, kind: string, icon: string, to: string) =>
    arr(data)
      .filter(
        (r: any) =>
          ![
            'COMPLETED',
            'CLOSED',
            'DONE',
            'REJECTED',
            'CANCELLED',
            'RESOLVED',
            'APPROVED',
            'REIMBURSED',
            'ALLOCATED',
            'RETURNED',
          ].includes(r.status)
      )
      .forEach((r: any) =>
        out.push({
          id: r.id,
          kind,
          icon,
          title: r.title,
          sub: `${r.refCode} · ${r.ownerName ?? ''}`,
          due: r.dueDate,
          to,
          status: r.status,
        })
      );
  R(claims, 'Expense claim', 'receipt_long', '/ps/expenses');
  R(assets, 'Asset request', 'devices', '/ps/assets');
  R(learn, 'Training enrolment', 'school', '/ps/learning');
  R(tickets, 'Helpdesk ticket', 'support_agent', '/ps/helpdesk');
  R(od, 'On-duty request', 'badge', '/tl/requests');
  R(ot, 'Overtime request', 'more_time', '/tl/requests');
  R(comp, 'Comp-off claim', 'event_repeat', '/tl/requests');
  R(sl, 'Short leave', 'timer', '/tl/requests');
  R(onb, 'Onboarding task', 'checklist', '/tal/onboarding');
  R(ints, 'Interview', 'event', '/tal/recruitment');
  return out;
}

export function InboxPage() {
  const t = useT();
  const nav = useNavigate();
  const q = useQuery({ queryKey: ['task-inbox'], queryFn: loadTasks, refetchInterval: 90_000 });
  return (
    <div className="hrp-page">
      <PageHeader
        title={t('nav.inbox')}
        subtitle="Approvals and tasks waiting for you across leave, attendance, timesheets, expenses, assets, learning, onboarding and helpdesk."
        actions={
          <Button onClick={() => q.refetch()} startIcon={<Icon name="refresh" />}>
            {t('common.refresh')}
          </Button>
        }
      />
      <div className="hrp-card flush">
        {q.isLoading ? (
          <SkeletonRows />
        ) : q.data?.length ? (
          <div>
            {q.data.map((x) => (
              <button
                key={x.kind + x.id}
                onClick={() => nav(x.to)}
                className="notif-row"
                style={{ alignItems: 'center', gap: 14 }}
              >
                <span className="hrp-avatar">
                  <Icon name={x.icon} />
                </span>
                <span style={{ flex: 1, textAlign: 'left', minWidth: 0 }}>
                  <strong>{x.title}</strong>
                  <br />
                  <span className="hrp-muted" style={{ fontSize: 12.5 }}>
                    {x.kind}
                    {x.sub ? ` · ${x.sub}` : ''}
                  </span>
                </span>
                {x.due && <Chip tone="warning">Due {fmtDate(x.due)}</Chip>}
                <StatusChip status={x.status} />
                <Icon name="chevron_right" />
              </button>
            ))}
          </div>
        ) : (
          <EmptyState icon="task_alt" title="You're all caught up" hint="No approvals or tasks are waiting for you." />
        )}
      </div>
    </div>
  );
}
