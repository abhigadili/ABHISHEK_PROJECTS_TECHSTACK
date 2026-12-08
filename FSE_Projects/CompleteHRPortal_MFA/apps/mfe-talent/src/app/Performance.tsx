import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import LinearProgress from '@mui/material/LinearProgress';
import Rating from '@mui/material/Rating';
import Slider from '@mui/material/Slider';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import {
  BarCard,
  CrudPage,
  DataTable,
  DonutCard,
  EmptyState,
  FormDialog,
  Icon,
  RecordWorkspace,
  StatCard,
  StatusChip,
  TabbedPage,
  useHttp,
  useT,
  useToast,
  useUser,
} from '@hrp/ui-react';
import type { CrudConfig } from '@hrp/api-contract';
import { fmtDate, today } from '@hrp/utils';

const STAFF = ['HR_ADMIN', 'HR_EXECUTIVE', 'SUPER_ADMIN'];
const stars = (n?: number) => (n ? '★'.repeat(Math.round(n)) + '☆'.repeat(Math.max(0, 5 - Math.round(n))) : '—');

function ReviewDialog({ review, onClose }: { review: any; onClose: () => void }) {
  const http = useHttp();
  const toast = useToast();
  const qc = useQueryClient();
  const user = useUser();
  const form = useQuery({
    queryKey: ['perf-form', review?.formId],
    enabled: !!review,
    queryFn: () => http.get<any>(`/api/v1/performance/forms/${review.formId}`),
  });
  const full = useQuery({
    queryKey: ['perf-review', review?.id],
    enabled: !!review,
    queryFn: () => http.get<any>(`/api/v1/performance/reviews/${review.id}`),
  });
  const hist = useQuery({
    queryKey: ['perf-hist', review?.id],
    enabled: !!review,
    queryFn: () => http.get<any[]>(`/api/v1/performance/reviews/${review.id}/history`),
    retry: false,
  });
  const r = full.data ?? review;
  const isStaff = user?.roles.some((x) => STAFF.includes(x));
  const mine = r?.employeeId === user?.employeeId;
  const mode: 'self' | 'manager' | 'approve' | 'view' =
    r?.status === 'SELF_PENDING' && mine
      ? 'self'
      : r?.status === 'SELF_SUBMITTED' && !mine
      ? 'manager'
      : r?.status === 'MANAGER_SUBMITTED' && isStaff
      ? 'approve'
      : 'view';
  const [rating, setRating] = useState<number | null>(null);
  const [text, setText] = useState<Record<string, any>>({});
  const [final, setFinal] = useState<number>(3);
  const prefill = (qid: string) =>
    (r?.answers ?? []).find(
      (a: any) =>
        a.questionId === qid &&
        (mode === 'view' || (mode === 'manager' ? a.respondent === 'MANAGER' : a.respondent === 'SELF'))
    );
  const questions = form.data?.questions ?? [];
  const answers = () =>
    questions.map((q: any) => ({
      questionId: q.id,
      rating: q.type === 'RATING' ? Number(text['r' + q.id] ?? prefill(q.id)?.rating ?? 0) || null : null,
      answerText: q.type === 'TEXT' ? text['t' + q.id] ?? prefill(q.id)?.answerText ?? '' : null,
    }));
  const done = () => {
    toast('success', 'Saved');
    qc.invalidateQueries({ queryKey: ['perf'] });
    onClose();
  };
  const fail = (e: any) => toast('error', e.fieldErrors ? Object.values(e.fieldErrors).join(', ') : e.message);
  const selfSubmit = useMutation({
    mutationFn: async () => {
      await http.put(`/api/v1/performance/reviews/${r.id}/self`, {
        selfRating: rating ?? 3,
        achievements: text.achievements,
        strengths: text.strengths,
        improvementAreas: text.improvement,
        answers: answers(),
      });
      await http.post(`/api/v1/performance/reviews/${r.id}/self/submit`);
    },
    onSuccess: done,
    onError: fail,
  });
  const mgrSubmit = useMutation({
    mutationFn: async () => {
      await http.put(`/api/v1/performance/reviews/${r.id}/manager`, {
        managerRating: rating ?? 3,
        managerFeedback: text.feedback,
        strengths: text.strengths,
        improvementAreas: text.improvement,
        answers: answers(),
      });
      await http.post(`/api/v1/performance/reviews/${r.id}/manager/submit`);
    },
    onSuccess: done,
    onError: fail,
  });
  const approve = useMutation({
    mutationFn: () =>
      http.post(`/api/v1/performance/reviews/${r.id}/approve`, { finalRating: final, comment: text.hr }),
    onSuccess: done,
    onError: fail,
  });
  const back = useMutation({
    mutationFn: () => http.post(`/api/v1/performance/reviews/${r.id}/return`, { comment: text.hr || 'Please revise' }),
    onSuccess: done,
    onError: fail,
  });
  return (
    <Dialog open={!!review} onClose={onClose} maxWidth="md" fullWidth scroll="paper">
      <DialogTitle>
        {r?.employeeName ?? 'Review'} <StatusChip status={r?.status} />
      </DialogTitle>
      <DialogContent dividers>
        {(form.isLoading || full.isLoading) && <LinearProgress />}
        {mode === 'view' || mode === 'approve' ? (
          <div className="hrp-grid cols-3" style={{ marginBottom: 16 }}>
            <StatCard label="Self rating" value={stars(r?.selfRating)} />
            <StatCard label="Manager rating" value={stars(r?.managerRating)} tone="info" />
            <StatCard label="Final rating" value={r?.finalRating ? stars(r.finalRating) : '—'} tone="success" />
          </div>
        ) : (
          <div style={{ marginBottom: 12 }}>
            <div className="hrp-muted">Overall {mode === 'self' ? 'self' : 'manager'} rating</div>
            <Rating size="large" value={rating ?? 3} onChange={(_, v) => setRating(v)} />
          </div>
        )}
        {['achievements', 'strengths', 'improvement'].map((k) =>
          mode === 'view' || mode === 'approve' ? (
            r?.[k === 'improvement' ? 'improvementAreas' : k] && (
              <p key={k}>
                <strong style={{ textTransform: 'capitalize' }}>{k}:</strong>{' '}
                {r[k === 'improvement' ? 'improvementAreas' : k]}
              </p>
            )
          ) : k === 'achievements' && mode === 'manager' ? null : (
            <TextField
              key={k}
              label={k === 'improvement' ? 'Areas of improvement' : k[0].toUpperCase() + k.slice(1)}
              multiline
              minRows={2}
              value={text[k] ?? ''}
              onChange={(e) => setText({ ...text, [k]: e.target.value })}
              sx={{ mb: 2 }}
            />
          )
        )}
        {mode === 'manager' && (
          <TextField
            label="Manager feedback"
            multiline
            minRows={2}
            value={text.feedback ?? ''}
            onChange={(e) => setText({ ...text, feedback: e.target.value })}
            sx={{ mb: 2 }}
          />
        )}
        {(mode === 'view' || mode === 'approve') && r?.managerFeedback && (
          <p>
            <strong>Manager feedback:</strong> {r.managerFeedback}
          </p>
        )}
        {questions.length > 0 && <h3 style={{ margin: '12px 0 8px' }}>Evaluation form — {form.data?.name}</h3>}
        {questions.map((q: any) => (
          <div key={q.id} style={{ marginBottom: 16 }}>
            <div className="hrp-muted" style={{ fontSize: 12 }}>
              {q.section}
            </div>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>{q.text}</div>
            {q.type === 'RATING' ? (
              <Rating
                value={Number(text['r' + q.id] ?? prefill(q.id)?.rating ?? 0)}
                readOnly={mode === 'view' || mode === 'approve'}
                onChange={(_, v) => setText({ ...text, ['r' + q.id]: v })}
              />
            ) : (
              <TextField
                multiline
                minRows={2}
                value={text['t' + q.id] ?? prefill(q.id)?.answerText ?? ''}
                disabled={mode === 'view' || mode === 'approve'}
                onChange={(e) => setText({ ...text, ['t' + q.id]: e.target.value })}
              />
            )}
          </div>
        ))}
        {(hist.data ?? []).length > 0 && (
          <p className="hrp-muted" style={{ fontSize: 12.5 }}>
            History: {(hist.data ?? []).map((h: any) => h.action ?? h.status).join(' → ')}
          </p>
        )}
        {mode === 'approve' && (
          <div>
            <div className="hrp-muted">Final rating (calibrated)</div>
            <Slider
              value={final}
              min={1}
              max={5}
              step={0.5}
              marks
              valueLabelDisplay="auto"
              onChange={(_, v) => setFinal(v as number)}
              sx={{ maxWidth: 360, display: 'block' }}
            />
            <TextField
              label="HR comment"
              multiline
              minRows={2}
              value={text.hr ?? ''}
              onChange={(e) => setText({ ...text, hr: e.target.value })}
              sx={{ mt: 2 }}
            />
          </div>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Close</Button>
        {mode === 'self' && (
          <Button variant="contained" disabled={selfSubmit.isPending} onClick={() => selfSubmit.mutate()}>
            Submit self-evaluation
          </Button>
        )}
        {mode === 'manager' && (
          <Button variant="contained" disabled={mgrSubmit.isPending} onClick={() => mgrSubmit.mutate()}>
            Submit evaluation
          </Button>
        )}
        {mode === 'approve' && (
          <>
            <Button color="warning" onClick={() => back.mutate()}>
              Return to manager
            </Button>
            <Button variant="contained" disabled={approve.isPending} onClick={() => approve.mutate()}>
              Approve review
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}

function Reviews() {
  const http = useHttp();
  const user = useUser();
  const [open, setOpen] = useState<any>(null);
  const isStaff = user?.roles.some((x) => STAFF.includes(x));
  const mine = useQuery({
    queryKey: ['perf', 'mine'],
    queryFn: () => http.get<any[]>('/api/v1/performance/reviews/me'),
  });
  const pend = useQuery({
    queryKey: ['perf', 'pending'],
    queryFn: () => http.get<any[]>('/api/v1/performance/reviews/pending'),
    retry: false,
  });
  const cols = [
    { key: 'employeeName', header: 'Employee', render: (r: any) => <strong>{r.employeeName}</strong> },
    { key: 'status', header: 'Status', render: (r: any) => <StatusChip status={r.status} /> },
    { key: 'selfRating', header: 'Self', render: (r: any) => stars(r.selfRating) },
    { key: 'managerRating', header: 'Manager', render: (r: any) => stars(r.managerRating) },
    { key: 'finalRating', header: 'Final', render: (r: any) => stars(r.finalRating) },
    { key: 'a', header: '', align: 'right' as const, render: () => <Icon name="chevron_right" /> },
  ];
  const arr = (x: any) => (Array.isArray(x) ? x : x?.content ?? []);
  return (
    <div className="hrp-page">
      <div className="hrp-card flush">
        <div style={{ padding: '16px 20px 0' }}>
          <h2>
            <Icon name="person" />
            My reviews
          </h2>
        </div>
        <DataTable
          rows={arr(mine.data)}
          rowKey={(r: any) => r.id}
          loading={mine.isFetching}
          error={mine.error}
          onRowClick={setOpen}
          columns={cols}
          emptyTitle="No reviews yet"
          emptyHint="Reviews appear when HR activates a review cycle."
        />
      </div>
      <div className="hrp-card flush">
        <div style={{ padding: '16px 20px 0' }}>
          <h2>
            <Icon name="rate_review" />
            {isStaff ? 'Reviews awaiting HR / manager action' : 'Team reviews awaiting my evaluation'}
          </h2>
        </div>
        <DataTable
          rows={arr(pend.data)}
          rowKey={(r: any) => r.id}
          loading={pend.isFetching}
          onRowClick={setOpen}
          columns={cols}
          emptyTitle="Nothing pending"
          emptyHint="No reviews need your action."
        />
      </div>
      {open && <ReviewDialog review={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Goals() {
  const http = useHttp();
  const toast = useToast();
  const qc = useQueryClient();
  const t = useT();
  const goals = useQuery({
    queryKey: ['perf', 'goals'],
    queryFn: () => http.get<any[]>('/api/v1/performance/goals/me'),
  });
  const cycles = useQuery({
    queryKey: ['perf', 'cycles'],
    queryFn: () => http.get<any[]>('/api/v1/performance/cycles').catch(() => [] as any[]),
  });
  const [form, setForm] = useState<any | null>(null);
  const prog = useMutation({
    mutationFn: ({ g, p, s }: any) =>
      http.patch(`/api/v1/performance/goals/${g.id}/progress`, { progress: p, status: s }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['perf', 'goals'] }),
    onError: (e: any) => toast('error', e.message),
  });
  const kr = useMutation({
    mutationFn: ({ g, k, v }: any) =>
      http.patch(`/api/v1/performance/goals/${g.id}/key-results/${k.id}`, { currentValue: v }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['perf', 'goals'] }),
    onError: (e: any) => toast('error', e.message),
  });
  const rows = goals.data ?? [];
  const cyc = (cycles.data ?? []).map((c: any) => ({ value: c.id, label: c.name }));
  return (
    <div className="hrp-page">
      <div className="hrp-row">
        <div className="hrp-grid cols-3" style={{ flex: 1 }}>
          <StatCard label="Goals & OKRs" value={rows.length} icon="flag" />
          <StatCard
            label="Completed"
            value={rows.filter((g: any) => g.status === 'COMPLETED').length}
            icon="task_alt"
            tone="success"
          />
          <StatCard
            label="Average progress"
            value={`${
              rows.length ? Math.round(rows.reduce((s: number, g: any) => s + g.progress, 0) / rows.length) : 0
            }%`}
            icon="trending_up"
            tone="info"
          />
        </div>
      </div>
      <div className="hrp-actions">
        <Button
          variant="contained"
          startIcon={<Icon name="add" />}
          onClick={() => setForm({ type: 'GOAL', weight: 5, targetDate: today() })}
        >
          {t('common.new')} goal / OKR
        </Button>
      </div>
      {rows.length === 0 && !goals.isLoading && (
        <div className="hrp-card">
          <EmptyState icon="flag" title="No goals yet" hint="Set goals and OKRs with measurable key results." />
        </div>
      )}
      <div className="hrp-grid cols-2">
        {rows.map((g: any) => (
          <div key={g.id} className="hrp-card">
            <div className="hrp-row">
              <strong style={{ flex: 1 }}>{g.title}</strong>
              <span className="hrp-chip primary">{g.type}</span>
              <StatusChip status={g.status} />
            </div>
            <p className="hrp-muted" style={{ margin: '6px 0' }}>
              {g.description}
            </p>
            <div className="hrp-row">
              <LinearProgress variant="determinate" value={g.progress} sx={{ flex: 1, height: 8, borderRadius: 4 }} />
              <strong>{g.progress}%</strong>
            </div>
            <Slider
              size="small"
              value={g.progress}
              onChangeCommitted={(_, v) =>
                prog.mutate({
                  g,
                  p: v as number,
                  s: (v as number) >= 100 ? 'COMPLETED' : (v as number) > 0 ? 'IN_PROGRESS' : 'NOT_STARTED',
                })
              }
              valueLabelDisplay="auto"
              sx={{ mt: 1 }}
            />
            {(g.keyResults ?? []).map((k: any) => (
              <div key={k.id} className="hrp-row" style={{ padding: '4px 0', fontSize: 13 }}>
                <span style={{ flex: 1 }}>{k.description}</span>
                <TextField
                  type="number"
                  size="small"
                  sx={{ width: 90 }}
                  defaultValue={k.currentValue}
                  onBlur={(e) =>
                    Number(e.target.value) !== Number(k.currentValue) && kr.mutate({ g, k, v: Number(e.target.value) })
                  }
                />{' '}
                <span className="hrp-muted">
                  / {k.targetValue} {k.unit}
                </span>
              </div>
            ))}
            <div className="hrp-muted" style={{ fontSize: 12, marginTop: 6 }}>
              Target {fmtDate(g.targetDate)} · weight {g.weight}/10
            </div>
          </div>
        ))}
      </div>
      <FormDialog
        open={!!form}
        title="New goal / OKR"
        onClose={() => setForm(null)}
        defaults={form ?? {}}
        fields={[
          { key: 'title', label: 'Title', type: 'text', required: true, full: true },
          { key: 'description', label: 'Description', type: 'textarea', full: true },
          { key: 'type', label: 'Type', type: 'select', options: ['GOAL', 'OKR'], required: true },
          { key: 'cycleId', label: 'Review cycle', type: 'select', choices: cyc },
          { key: 'targetDate', label: 'Target date', type: 'date', required: true },
          { key: 'weight', label: 'Weight (1-10)', type: 'number' },
          { key: 'krs', label: 'Key results (description|target|unit)', type: 'tags', full: true },
        ]}
        onSubmit={async (v) => {
          await http.post('/api/v1/performance/goals', {
            title: v.title,
            description: v.description || null,
            type: v.type,
            cycleId: v.cycleId || null,
            targetDate: v.targetDate,
            weight: Number(v.weight || 0),
            keyResults: ((v.krs as string[]) ?? []).map((s) => {
              const [d, tv, u] = s.split('|');
              return { description: d, targetValue: Number(tv || 100), currentValue: 0, unit: u || '%' };
            }),
          });
          toast('success', 'Goal created');
          setForm(null);
          qc.invalidateQueries({ queryKey: ['perf', 'goals'] });
        }}
      />
    </div>
  );
}

function Feedback() {
  const http = useHttp();
  const toast = useToast();
  const qc = useQueryClient();
  const me = useQuery({ queryKey: ['perf', 'fb'], queryFn: () => http.get<any[]>('/api/v1/performance/feedback/me') });
  const [open, setOpen] = useState(false);
  return (
    <div className="hrp-page">
      <div className="hrp-actions">
        <Button variant="contained" startIcon={<Icon name="add_comment" />} onClick={() => setOpen(true)}>
          Give feedback
        </Button>
      </div>
      <div className="hrp-card flush">
        <DataTable
          rows={me.data ?? []}
          rowKey={(r: any) => r.id}
          loading={me.isFetching}
          columns={[
            { key: 'type', header: 'Type', render: (r: any) => <span className="hrp-chip primary">{r.type}</span> },
            { key: 'rating', header: 'Rating', render: (r: any) => stars(r.rating) },
            { key: 'comment', header: 'Feedback' },
            { key: 'createdAt', header: 'Date', render: (r: any) => fmtDate(r.createdAt) },
          ]}
          emptyTitle="No feedback yet"
        />
      </div>
      <FormDialog
        open={open}
        title="Give feedback"
        onClose={() => setOpen(false)}
        defaults={{ type: 'PEER', rating: 4 }}
        fields={[
          { key: 'toEmployeeId', label: 'To', type: 'employee', required: true, full: true },
          { key: 'type', label: 'Type', type: 'select', options: ['PEER', 'MANAGER'], required: true },
          { key: 'rating', label: 'Rating', type: 'rating' },
          { key: 'comment', label: 'Feedback', type: 'richtext', required: true },
        ]}
        onSubmit={async (v) => {
          await http.post('/api/v1/performance/feedback', {
            toEmployeeId: v.toEmployeeId,
            type: v.type,
            rating: Number(v.rating) || null,
            comment: String(v.comment)
              .replace(/<[^>]+>/g, ' ')
              .trim(),
          });
          toast('success', 'Feedback sent');
          setOpen(false);
          qc.invalidateQueries({ queryKey: ['perf', 'fb'] });
        }}
      />
    </div>
  );
}

function Cycles() {
  const http = useHttp();
  const toast = useToast();
  const [sum, setSum] = useState<any>(null);
  const forms = useQuery({ queryKey: ['perf', 'forms'], queryFn: () => http.get<any[]>('/api/v1/performance/forms') });
  const cfg = useMemo<CrudConfig>(
    () => ({
      title: 'Review cycles',
      singular: 'Cycle',
      hideHeader: true,
      list: { path: '/api/v1/performance/cycles' },
      columns: [
        { key: 'name', header: 'Cycle' },
        { key: 'type', header: 'Type' },
        { key: 'periodStart', header: 'From', type: 'date' },
        { key: 'periodEnd', header: 'To', type: 'date' },
        { key: 'selfEvalDeadline', header: 'Self-eval due', type: 'date' },
        { key: 'managerEvalDeadline', header: 'Manager due', type: 'date' },
        { key: 'status', header: 'Status', type: 'status' },
      ],
      fields: [
        { key: 'name', label: 'Name', type: 'text', required: true },
        {
          key: 'type',
          label: 'Type',
          type: 'select',
          options: ['ANNUAL', 'HALF_YEARLY', 'QUARTERLY', 'PROBATION'],
          required: true,
        },
        { key: 'periodStart', label: 'Period start', type: 'date', required: true },
        { key: 'periodEnd', label: 'Period end', type: 'date', required: true },
        { key: 'selfEvalDeadline', label: 'Self-evaluation deadline', type: 'date', required: true },
        { key: 'managerEvalDeadline', label: 'Manager deadline', type: 'date', required: true },
        {
          key: 'formId',
          label: 'Evaluation form',
          type: 'select',
          choices: (forms.data ?? []).map((f) => ({ value: f.id, label: f.name })),
        },
      ],
      toPayload: (v) => ({ ...v, formId: v.formId || null }),
      create: { path: '/api/v1/performance/cycles' },
      rowActions: [
        {
          label: 'Activate (creates reviews)',
          icon: 'play_arrow',
          show: (r) => r.status === 'DRAFT',
          confirm: 'Activate this cycle and create a review for every active employee?',
          run: async (r) => {
            await http.post(`/api/v1/performance/cycles/${r.id}/activate`);
            return 'Cycle activated';
          },
        },
        {
          label: 'Close cycle',
          icon: 'lock',
          show: (r) => r.status === 'ACTIVE',
          confirm: 'Close this cycle?',
          run: async (r) => {
            await http.post(`/api/v1/performance/cycles/${r.id}/close`);
            return 'Closed';
          },
        },
        {
          label: 'Rating distribution',
          icon: 'bar_chart',
          run: async (r) => {
            setSum(await http.get(`/api/v1/performance/cycles/${r.id}/summary`));
          },
        },
        {
          label: 'Send reminders',
          icon: 'notifications_active',
          run: async () => {
            await http.post('/api/v1/performance/reminders/run');
            return 'Reminders sent';
          },
        },
      ],
    }),
    [forms.data, http]
  );
  void toast;
  return (
    <>
      <CrudPage config={{ ...cfg, hideHeader: false, title: 'Review cycles' }} />
      {sum && (
        <div className="hrp-page" style={{ paddingTop: 0 }}>
          <div className="hrp-grid cols-3">
            <StatCard label={sum.cycleName} value={sum.totalReviews} hint="reviews" icon="rate_review" />
            <StatCard
              label="Avg self / manager"
              value={`${sum.averageSelfRating ?? '—'} / ${sum.averageManagerRating ?? '—'}`}
              tone="info"
              icon="star_half"
            />
            <StatCard label="Avg final" value={sum.averageFinalRating ?? '—'} tone="success" icon="grade" />
          </div>
          <div className="hrp-grid cols-2">
            <BarCard
              title="Calibration — final rating distribution"
              data={Object.entries(sum.finalRatingDistribution ?? {}).map(([name, v]) => ({
                name: `${name}★`,
                employees: v as number,
              }))}
              series={[{ key: 'employees' }]}
            />
            <DonutCard
              title="Review status"
              data={Object.entries(sum.byStatus ?? {}).map(([name, value]) => ({ name, value: value as number }))}
            />
          </div>
        </div>
      )}
    </>
  );
}

function Forms() {
  const cfg: CrudConfig = {
    title: 'Evaluation forms',
    singular: 'Form',
    hideHeader: false,
    list: { path: '/api/v1/performance/forms' },
    columns: [
      { key: 'name', header: 'Form' },
      { key: 'description', header: 'Description' },
      { key: 'n', header: 'Questions', value: (f) => (f.questions ?? []).length },
      { key: 'active', header: 'Active', type: 'bool' },
    ],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'text', full: true },
      { key: 'q', label: 'Questions (Section|Question|RATING or TEXT)', type: 'tags', full: true, required: true },
      { key: 'active', label: 'Active', type: 'bool' },
    ],
    toForm: (f) => ({ ...f, q: (f.questions ?? []).map((q: any) => `${q.section}|${q.text}|${q.type}`) }),
    toPayload: (v) => ({
      name: v.name,
      description: v.description || null,
      active: v.active !== false,
      questions: (v.q as string[]).map((s, i) => {
        const [section, text, type] = s.split('|');
        return {
          section: section || 'General',
          text: text || section,
          type: (type || 'RATING').trim().toUpperCase(),
          weight: 1,
          required: true,
          orderNo: i + 1,
        };
      }),
    }),
    create: { path: '/api/v1/performance/forms' },
    update: { path: (r) => `/api/v1/performance/forms/${r.id}` },
  };
  return <CrudPage config={cfg} />;
}

export function Performance() {
  const user = useUser();
  const staff = user?.roles.some((x) => STAFF.includes(x));
  const lead = user?.roles.some((x) => [...STAFF, 'MANAGER', 'PROJECT_MANAGER'].includes(x));
  return (
    <TabbedPage
      title="Performance & appraisal"
      subtitle="Review cycles, evaluations, goals/OKRs, feedback, 360°, KPIs, calibration and career planning."
      tabs={[
        { id: 'reviews', label: 'Reviews', element: <Reviews /> },
        { id: 'goals', label: 'Goals & OKRs', element: <Goals /> },
        { id: 'feedback', label: 'Feedback', element: <Feedback /> },
        {
          id: 'peer',
          label: 'Peer reviews',
          element: <RecordWorkspace module="talent" collection="peer-reviews" hideHeader />,
        },
        {
          id: '360',
          label: '360° feedback',
          element: <RecordWorkspace module="talent" collection="feedback-360" hideHeader />,
        },
        { id: 'kpi', label: 'KPIs', element: <RecordWorkspace module="talent" collection="kpis" hideHeader /> },
        { id: 'kra', label: 'KRAs', element: <RecordWorkspace module="talent" collection="kras" hideHeader /> },
        {
          id: 'career',
          label: 'Career plans',
          element: <RecordWorkspace module="talent" collection="career-plans" hideHeader />,
        },
        {
          id: 'promo',
          label: 'Promotion recommendations',
          hidden: !lead,
          element: <RecordWorkspace module="talent" collection="promotion-recommendations" hideHeader />,
        },
        {
          id: 'salary',
          label: 'Salary recommendations',
          hidden: !lead,
          element: <RecordWorkspace module="talent" collection="salary-recommendations" hideHeader />,
        },
        {
          id: 'calibration',
          label: 'Calibration',
          hidden: !lead,
          element: <RecordWorkspace module="talent" collection="calibration" hideHeader />,
        },
        { id: 'cycles', label: 'Cycles & analytics', hidden: !staff, element: <Cycles /> },
        { id: 'forms', label: 'Forms', hidden: !staff, element: <Forms /> },
      ]}
    />
  );
}
