import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import InputAdornment from '@mui/material/InputAdornment';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import { Avatar, EmptyState, Icon, PageHeader, SkeletonRows, StatusChip, useHttp, useT } from '@hrp/ui-react';

interface N {
  employeeId: string;
  employeeCode: string;
  fullName: string;
  designation: string;
  department: string;
  status: string;
  directReports: number;
  reports: N[];
}
const flat = (n: N[], acc: N[] = []): N[] => {
  n.forEach((x) => {
    acc.push(x);
    flat(x.reports ?? [], acc);
  });
  return acc;
};
const count = (n: N): number => 1 + (n.reports ?? []).reduce((a, c) => a + count(c), 0);

function Node({
  n,
  q,
  dept,
  open,
  toggle,
  pick,
  level,
}: {
  n: N;
  q: string;
  dept: string;
  open: Record<string, boolean>;
  toggle: (id: string) => void;
  pick: (n: N) => void;
  level: number;
}) {
  const hit = q && n.fullName.toLowerCase().includes(q.toLowerCase());
  const dim = (dept && n.department !== dept) || (q && !hit);
  const expanded = open[n.employeeId] ?? level < 2;
  return (
    <li>
      <div
        className="oc-card"
        style={{
          opacity: dim && !(n.reports ?? []).length ? 0.35 : 1,
          outline: hit ? '2px solid var(--hrp-primary)' : undefined,
        }}
        onClick={() => pick(n)}
      >
        <Avatar name={n.fullName} />
        <div style={{ minWidth: 0 }}>
          <strong style={{ display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {n.fullName}
          </strong>
          <span className="hrp-muted" style={{ fontSize: 12 }}>
            {n.designation}
          </span>
          <br />
          <span className="hrp-chip primary" style={{ fontSize: 10.5 }}>
            {n.department}
          </span>
        </div>
        {(n.reports ?? []).length > 0 && (
          <button
            className="oc-tg"
            onClick={(e) => {
              e.stopPropagation();
              toggle(n.employeeId);
            }}
            aria-label="expand"
          >
            {expanded ? '−' : `+${count(n) - 1}`}
          </button>
        )}
      </div>
      {(n.reports ?? []).length > 0 && expanded && (
        <ul>
          {n.reports.map((c) => (
            <Node
              key={c.employeeId}
              n={c}
              q={q}
              dept={dept}
              open={open}
              toggle={toggle}
              pick={pick}
              level={level + 1}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export function OrgChart() {
  const http = useHttp();
  const t = useT();
  const q = useQuery({ queryKey: ['org-chart'], queryFn: () => http.get<N[]>('/api/v1/organization/chart') });
  const [text, setText] = useState('');
  const [dept, setDept] = useState('');
  const [sel, setSel] = useState<N | null>(null);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [view, setView] = useState<'chart' | 'list'>('chart');
  const all = useMemo(() => flat(q.data ?? []), [q.data]);
  const depts = useMemo(() => [...new Set(all.map((n) => n.department))].sort(), [all]);
  const chain = useQuery({
    queryKey: ['chain', sel?.employeeId],
    enabled: !!sel,
    queryFn: () => http.get<any[]>(`/api/v1/organization/employees/${sel!.employeeId}/reporting-chain`),
  });
  const subs = useQuery({
    queryKey: ['subs', sel?.employeeId],
    enabled: !!sel,
    queryFn: () =>
      http.get<any[]>(`/api/v1/organization/employees/${sel!.employeeId}/subordinates`).catch(() => [] as any[]),
  });
  const sub = useQuery({
    queryKey: ['subchart', sel?.employeeId],
    enabled: !!sel,
    queryFn: () => http.get<any>(`/api/v1/organization/chart/${sel!.employeeId}`).catch(() => null),
  });
  const expandAll = (v: boolean) => setOpen(Object.fromEntries(all.map((n) => [n.employeeId, v])));
  return (
    <div className="hrp-page">
      <PageHeader
        title={t('nav.orgChart')}
        subtitle={`${all.length} people · ${depts.length} departments`}
        actions={
          <>
            <Button onClick={() => expandAll(true)}>Expand all</Button>
            <Button onClick={() => expandAll(false)}>Collapse</Button>
          </>
        }
      />
      <div className="hrp-card">
        <div className="hrp-row" style={{ flexWrap: 'wrap' }}>
          <TextField
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search employee…"
            sx={{ maxWidth: 300 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Icon name="search" />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            select
            label="Department"
            value={dept}
            onChange={(e) => setDept(e.target.value)}
            sx={{ maxWidth: 240 }}
            InputLabelProps={{ shrink: true }}
            SelectProps={{ displayEmpty: true }}
          >
            <MenuItem value="">All departments</MenuItem>
            {depts.map((d) => (
              <MenuItem key={d} value={d}>
                {d}
              </MenuItem>
            ))}
          </TextField>
          <span className="hrp-spacer" />
          <ToggleButtonGroup size="small" exclusive value={view} onChange={(_, v) => v && setView(v)}>
            <ToggleButton value="chart">
              <Icon name="account_tree" />
            </ToggleButton>
            <ToggleButton value="list">
              <Icon name="view_list" />
            </ToggleButton>
          </ToggleButtonGroup>
        </div>
      </div>
      <div className="hrp-card" style={{ overflow: 'auto' }}>
        {q.isLoading ? (
          <SkeletonRows />
        ) : !all.length ? (
          <EmptyState icon="account_tree" />
        ) : view === 'chart' ? (
          <ul className="oc-tree">
            {(q.data ?? []).map((n) => (
              <Node
                key={n.employeeId}
                n={n}
                q={text}
                dept={dept}
                open={open}
                toggle={(id) => setOpen({ ...open, [id]: !(open[id] ?? true) })}
                pick={setSel}
                level={0}
              />
            ))}
          </ul>
        ) : (
          <table className="hrp-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Designation</th>
                <th>Department</th>
                <th>Direct reports</th>
              </tr>
            </thead>
            <tbody>
              {all
                .filter(
                  (n) =>
                    (!dept || n.department === dept) && (!text || n.fullName.toLowerCase().includes(text.toLowerCase()))
                )
                .map((n) => (
                  <tr key={n.employeeId} className="clickable" onClick={() => setSel(n)} style={{ cursor: 'pointer' }}>
                    <td>
                      <strong>{n.fullName}</strong> <span className="hrp-muted">{n.employeeCode}</span>
                    </td>
                    <td>{n.designation}</td>
                    <td>{n.department}</td>
                    <td>{n.directReports}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>
      <Dialog open={!!sel} onClose={() => setSel(null)} maxWidth="xs" fullWidth>
        <DialogTitle>
          <div className="hrp-row">
            <Avatar name={sel?.fullName} />
            {sel?.fullName}
          </div>
        </DialogTitle>
        <DialogContent dividers>
          {sel && (
            <>
              <div className="hrp-muted">
                {sel.employeeCode} · {sel.designation} · {sel.department}
              </div>
              <p>
                <StatusChip status={sel.status} /> · {sel.directReports} direct report(s)
              </p>
              <h4 style={{ margin: '8px 0' }}>
                Team under {sel.fullName.split(' ')[0]} ({(subs.data ?? []).length} in hierarchy
                {sub.data ? `, ${(sub.data.reports ?? []).length} direct` : ''})
              </h4>
              {(subs.data ?? []).slice(0, 8).map((x: any) => (
                <div key={x.employeeId ?? x.id} className="hrp-muted" style={{ fontSize: 13 }}>
                  • {x.fullName ?? x.name}
                </div>
              ))}
              <h4 style={{ margin: '8px 0' }}>Reporting chain</h4>
              {(chain.data ?? []).map((c: any, i: number) => (
                <div key={i} style={{ paddingLeft: i * 14 }}>
                  ↳ {c.fullName ?? c.managerName ?? c.name} <span className="hrp-muted">{c.designation}</span>
                </div>
              ))}
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSel(null)}>Close</Button>
        </DialogActions>
      </Dialog>
      <style>{`.oc-tree,.oc-tree ul{list-style:none;margin:0;padding:0}.oc-tree{display:flex;justify-content:flex-start;width:max-content;margin:0 auto}.oc-tree ul{display:flex;justify-content:center;padding-top:22px;position:relative}.oc-tree li{position:relative;padding:22px 8px 0;display:flex;flex-direction:column;align-items:center}
        .oc-tree ul::before{content:'';position:absolute;top:0;left:50%;border-left:2px solid var(--hrp-border-strong);height:22px}.oc-tree li::before,.oc-tree li::after{content:'';position:absolute;top:0;right:50%;border-top:2px solid var(--hrp-border-strong);width:50%;height:22px}.oc-tree li::after{right:auto;left:50%;border-left:2px solid var(--hrp-border-strong)}
        .oc-tree li:only-child::before,.oc-tree li:only-child::after{display:none}.oc-tree li:only-child{padding-top:0}.oc-tree li:first-child::before,.oc-tree li:last-child::after{border:0}.oc-tree li:last-child::before{border-right:2px solid var(--hrp-border-strong);border-radius:0 8px 0 0}.oc-tree li:first-child::after{border-radius:8px 0 0 0}
        .oc-tree>li::before,.oc-tree>li::after{display:none}.oc-tree>li{padding-top:0}
        .oc-card{position:relative;display:flex;gap:10px;align-items:center;width:230px;padding:10px 12px;background:var(--hrp-surface);border:1px solid var(--hrp-border);border-radius:12px;box-shadow:var(--hrp-shadow-sm);cursor:pointer;transition:transform .15s,box-shadow .15s}.oc-card:hover{transform:translateY(-2px);box-shadow:var(--hrp-shadow)}
        .oc-tg{position:absolute;left:50%;bottom:-12px;transform:translateX(-50%);min-width:24px;height:24px;border-radius:12px;border:1px solid var(--hrp-border-strong);background:var(--hrp-surface);cursor:pointer;font-size:11px;font-weight:700;color:var(--hrp-text);z-index:2}`}</style>
    </div>
  );
}
