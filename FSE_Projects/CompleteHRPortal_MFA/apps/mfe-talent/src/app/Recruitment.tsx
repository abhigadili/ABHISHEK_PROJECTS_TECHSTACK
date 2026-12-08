import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Button from '@mui/material/Button';
import {
  BarCard,
  DonutCard,
  FormDialog,
  Icon,
  RecordWorkspace,
  StatCard,
  TabbedPage,
  useHttp,
  useToast,
  useUser,
} from '@hrp/ui-react';
import { recordsApi, type RecordView } from '@hrp/api-contract';
import { fmtMoney, today } from '@hrp/utils';
import { fill, htmlToText, letterPdf } from './letters';

const SKILLS = [
  'Java',
  'Spring',
  'Python',
  'JavaScript',
  'TypeScript',
  'React',
  'Angular',
  'Node.js',
  'SQL',
  'MySQL',
  'AWS',
  'Azure',
  'Docker',
  'Kubernetes',
  'Kafka',
  'Selenium',
  'Testing',
  'Agile',
  'Scrum',
  'Figma',
  'Excel',
  'Payroll',
  'Recruitment',
];

/** Resume parsing (demo): extracts e-mail, phone, years of experience and known skills from pasted/loaded text. */
export function parseResume(text: string) {
  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0] ?? '';
  const phone = text.match(/(?:\+?\d{1,3}[\s-]?)?(?:\d[\s-]?){10}/)?.[0]?.trim() ?? '';
  const years = Number(text.match(/(\d{1,2})\+?\s*(?:years|yrs)/i)?.[1] ?? 0);
  const name =
    text
      .split('\n')
      .map((l) => l.trim())
      .find((l) => /^[A-Za-z][A-Za-z .'-]{3,40}$/.test(l)) ?? '';
  const skills = SKILLS.filter((s) => new RegExp(`\\b${s.replace('.', '\\.')}\\b`, 'i').test(text));
  return { name, email, phone, years, skills };
}

function ResumeButton() {
  const http = useHttp();
  const toast = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState<null | Record<string, any>>(null);
  const pick = () => {
    const i = document.createElement('input');
    i.type = 'file';
    i.accept = '.txt,.md,.csv,.rtf,.html';
    i.onchange = async () => {
      const f = i.files?.[0];
      if (!f) return;
      const t = await f.text();
      const p = parseResume(t);
      setOpen({
        title: p.name,
        email: p.email,
        phone: p.phone,
        experienceYears: p.years || '',
        skills: p.skills,
        resumeText: t.slice(0, 3500),
        source: 'Website',
      });
    };
    i.click();
  };
  return (
    <>
      <Button variant="outlined" startIcon={<Icon name="document_scanner" />} onClick={pick}>
        Parse resume (demo)
      </Button>
      <FormDialog
        open={!!open}
        title="New candidate from parsed resume"
        onClose={() => setOpen(null)}
        defaults={open ?? {}}
        submitLabel="Create candidate"
        fields={[
          { key: 'title', label: 'Candidate name', type: 'text', required: true, full: true },
          { key: 'email', label: 'Email', type: 'email', required: true },
          { key: 'phone', label: 'Phone', type: 'text' },
          { key: 'experienceYears', label: 'Experience (yrs)', type: 'number' },
          {
            key: 'source',
            label: 'Source',
            type: 'select',
            options: ['LinkedIn', 'Referral', 'Job portal', 'Agency', 'Campus', 'Website'],
          },
          { key: 'skills', label: 'Skills (extracted)', type: 'tags', full: true },
          { key: 'resumeText', label: 'Resume text', type: 'textarea', full: true },
        ]}
        onSubmit={async (v) => {
          const { title, ...data } = v;
          await recordsApi(http, 'recruitment').create('candidates', { title, data });
          toast('success', 'Candidate created from resume');
          setOpen(null);
          qc.invalidateQueries({ queryKey: ['rec', 'recruitment', 'candidates'] });
        }}
      />
    </>
  );
}

function Analytics() {
  const http = useHttp();
  const api = recordsApi(http, 'recruitment');
  const cand = useQuery({ queryKey: ['rec-an', 'candidates'], queryFn: () => api.stats('candidates') });
  const req = useQuery({ queryKey: ['rec-an', 'requisitions'], queryFn: () => api.stats('requisitions') });
  const offers = useQuery({ queryKey: ['rec-an', 'offers'], queryFn: () => api.stats('offers') });
  const ints = useQuery({ queryKey: ['rec-an', 'interviews'], queryFn: () => api.stats('interviews') });
  const list = useQuery({ queryKey: ['rec-an', 'cand-list'], queryFn: () => api.list('candidates', { size: 200 }) });
  const order = ['APPLIED', 'SCREENING', 'TECHNICAL', 'HR_ROUND', 'SELECTED', 'OFFERED', 'OFFER_ACCEPTED', 'HIRED'];
  const idx = (s: string) => order.indexOf(s);
  const funnel = order
    .map((s) => ({
      name: s.replace('_', ' '),
      candidates:
        (cand.data?.byStatus ?? [])
          .filter((b) => idx(b.status) >= idx(s) || s === 'APPLIED')
          .reduce((a, b) => a + b.count, 0) - (s === 'APPLIED' ? 0 : 0),
    }))
    .map((r, i) => ({
      ...r,
      candidates:
        (cand.data?.byStatus ?? []).filter((b) => idx(b.status) >= i).reduce((a, b) => a + b.count, 0) +
        (i === 0
          ? (cand.data?.byStatus ?? [])
              .filter((b) => ['REJECTED', 'OFFER_REJECTED'].includes(b.status))
              .reduce((a, b) => a + b.count, 0)
          : 0),
    }));
  const hired = (list.data?.content ?? []).filter((c: RecordView) => c.status === 'HIRED');
  const tth = hired.length
    ? Math.round(
        hired.reduce((s, c) => s + (new Date(c.updatedAt).getTime() - new Date(c.createdAt).getTime()) / 864e5, 0) /
          hired.length
      )
    : 0;
  const cost = req.data?.totalAmount ?? 0;
  const openReq = (req.data?.byStatus ?? [])
    .filter((b) => ['OPEN', 'APPROVED'].includes(b.status))
    .reduce((a, b) => a + b.count, 0);
  const src: Record<string, number> = {};
  (list.data?.content ?? []).forEach((c: RecordView) => {
    const s = c.data?.['source'] ?? 'Unknown';
    src[s] = (src[s] ?? 0) + 1;
  });
  return (
    <div className="hrp-page">
      <div className="hrp-grid cols-4">
        <StatCard label="Candidates" value={cand.data?.total ?? 0} icon="groups" loading={cand.isLoading} />
        <StatCard label="Open requisitions" value={openReq} icon="work" tone="info" loading={req.isLoading} />
        <StatCard
          label="Avg time to hire"
          value={tth ? `${tth} d` : '—'}
          icon="timer"
          tone="success"
          hint={`${hired.length} hired`}
        />
        <StatCard
          label="Estimated hiring budget"
          value={fmtMoney(cost)}
          icon="paid"
          tone="warning"
          hint="from requisitions"
        />
      </div>
      <div className="hrp-grid cols-2">
        <BarCard
          title="Recruitment funnel"
          horizontal
          data={funnel}
          series={[{ key: 'candidates', label: 'Candidates reaching stage' }]}
          loading={cand.isLoading}
        />
        <DonutCard
          title="Candidate sources"
          data={Object.entries(src).map(([name, value]) => ({ name, value }))}
          loading={list.isLoading}
        />
        <DonutCard
          title="Offers"
          data={(offers.data?.byStatus ?? []).map((b) => ({ name: b.status, value: b.count }))}
          loading={offers.isLoading}
        />
        <BarCard
          title="Interviews by status"
          data={(ints.data?.byStatus ?? []).map((b) => ({ name: b.status, interviews: b.count }))}
          series={[{ key: 'interviews' }]}
          loading={ints.isLoading}
        />
      </div>
    </div>
  );
}

export function Recruitment() {
  const http = useHttp();
  const toast = useToast();
  const offerLetter = (r: RecordView) => (
    <Button
      size="small"
      variant="outlined"
      startIcon={<Icon name="picture_as_pdf" />}
      onClick={async () => {
        const tpl = await recordsApi(http, 'config')
          .list('document-templates', { category: 'OFFER_LETTER', size: 1 })
          .then((p) => p.content[0])
          .catch(() => undefined);
        const vars = {
          employeeName: r.data['candidateName'] ?? r.title,
          designation: r.data['position'] ?? '',
          ctc: fmtMoney(r.amount ?? 0),
          joiningDate: r.data['joiningDate'] ?? '',
          date: today(),
        };
        const body = tpl?.data?.['body']
          ? htmlToText(fill(String(tpl.data['body']), vars))
          : `Dear ${vars.employeeName},\n\nWe are delighted to offer you the position of ${
              vars.designation
            } at Acme Technologies. Your annual compensation will be ${
              vars.ctc
            } (demo figures), and your proposed joining date is ${vars.joiningDate}.\n\n${
              r.data['terms'] ?? 'This offer is subject to satisfactory background and document verification.'
            }\n\nPlease confirm your acceptance by signing and returning this letter.\n\nSincerely,\nHuman Resources`;
        letterPdf('Offer of Employment', body.split('\n\n'), `offer-${r.refCode}.pdf`);
        toast('success', 'Offer letter generated');
      }}
    >
      Offer letter PDF
    </Button>
  );
  return (
    <TabbedPage
      title="Recruitment (ATS)"
      subtitle="Requisitions, openings, candidate pipeline, interviews, offers and hiring analytics."
      tabs={[
        {
          id: 'pipeline',
          label: 'Candidate pipeline',
          element: (
            <RecordWorkspace module="recruitment" collection="candidates" hideHeader extraActions={<ResumeButton />} />
          ),
        },
        {
          id: 'requisitions',
          label: 'Requisitions',
          element: <RecordWorkspace module="recruitment" collection="requisitions" hideHeader />,
        },
        {
          id: 'openings',
          label: 'Job openings',
          element: <RecordWorkspace module="recruitment" collection="openings" hideHeader />,
        },
        {
          id: 'interviews',
          label: 'Interviews',
          element: <RecordWorkspace module="recruitment" collection="interviews" hideHeader />,
        },
        {
          id: 'offers',
          label: 'Offers',
          element: <RecordWorkspace module="recruitment" collection="offers" hideHeader detailActions={offerLetter} />,
        },
        {
          id: 'communications',
          label: 'Candidate communication',
          element: <RecordWorkspace module="recruitment" collection="communications" hideHeader />,
        },
        { id: 'analytics', label: 'Analytics', element: <Analytics /> },
      ]}
    />
  );
}

const DEFAULT_TASKS: [string, string][] = [
  ['DOCUMENT', 'Collect ID & address proof'],
  ['DOCUMENT', 'Collect education certificates'],
  ['VERIFICATION', 'Previous employment verification'],
  ['AGREEMENT', 'Employment agreement signed'],
  ['ASSET', 'Allocate laptop & accessories'],
  ['ACCESS', 'Provision system access & VPN'],
  ['EMAIL', 'Create corporate e-mail account'],
  ['INDUCTION', 'Induction session'],
  ['TRAINING', 'Assign mandatory compliance training'],
];

export function Onboarding() {
  const http = useHttp();
  const toast = useToast();
  const qc = useQueryClient();
  const user = useUser();
  const [reg, setReg] = useState<RecordView | null>(null);
  const org = useQuery({
    queryKey: ['org-choices'],
    queryFn: async () => {
      const g = (p: string) =>
        http
          .get<any>(p, { size: 200 })
          .then((r) => (r.content as any[]).map((x) => ({ value: x.id, label: x.name ?? x.title })));
      const [d, s, l] = await Promise.all([
        g('/api/v1/organization/departments'),
        g('/api/v1/organization/designations'),
        g('/api/v1/organization/locations'),
      ]);
      return { d, s, l };
    },
  });
  const staff = user?.roles.some((r) => ['HR_ADMIN', 'HR_EXECUTIVE', 'RECRUITER', 'SUPER_ADMIN'].includes(r));
  const actions = (r: RecordView) =>
    staff ? (
      <>
        <Button
          size="small"
          variant="outlined"
          startIcon={<Icon name="checklist" />}
          onClick={async () => {
            const api = recordsApi(http, 'onboarding');
            for (const [category, title] of DEFAULT_TASKS)
              await api.create('tasks', {
                title: `${title} — ${r.title}`,
                category,
                ownerEmployeeId: r.ownerEmployeeId ?? null,
                ownerName: r.ownerName ?? r.title,
                dueDate: r.dueDate ?? null,
                data: { caseId: r.id },
              });
            toast('success', `${DEFAULT_TASKS.length} checklist tasks created`);
            qc.invalidateQueries({ queryKey: ['rec', 'onboarding'] });
          }}
        >
          Create standard checklist
        </Button>
        {!r.ownerEmployeeId && (
          <Button size="small" variant="contained" startIcon={<Icon name="badge" />} onClick={() => setReg(r)}>
            Register employee & ID
          </Button>
        )}
      </>
    ) : null;
  return (
    <>
      <TabbedPage
        title="Employee onboarding"
        subtitle="Pre-joining formalities, verifications, asset & access provisioning, induction and probation."
        tabs={[
          {
            id: 'cases',
            label: 'Onboarding cases',
            element: <RecordWorkspace module="onboarding" collection="cases" hideHeader detailActions={actions} />,
          },
          {
            id: 'tasks',
            label: 'Checklist & tasks',
            element: <RecordWorkspace module="onboarding" collection="tasks" hideHeader />,
          },
          {
            id: 'probation',
            label: 'Probation tracking',
            element: <RecordWorkspace module="onboarding" collection="probation" hideHeader />,
          },
        ]}
      />
      <FormDialog
        open={!!reg}
        title={`Register ${reg?.title ?? ''} as employee`}
        onClose={() => setReg(null)}
        submitLabel="Create employee & generate ID"
        defaults={{
          firstName: reg?.title.split(' ')[0] ?? '',
          lastName: reg?.title.split(' ').slice(1).join(' ') ?? '',
          workEmail: reg?.data['email'] ?? '',
          joiningDate: reg?.data['joiningDate'] ?? today(),
          employmentType: 'FULL_TIME',
        }}
        fields={[
          { key: 'firstName', label: 'First name', type: 'text', required: true },
          { key: 'lastName', label: 'Last name', type: 'text', required: true },
          { key: 'workEmail', label: 'Work email', type: 'email', required: true },
          { key: 'joiningDate', label: 'Joining date', type: 'date', required: true },
          {
            key: 'employmentType',
            label: 'Type',
            type: 'select',
            options: ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN'],
            required: true,
          },
          { key: 'departmentId', label: 'Department', type: 'select', choices: org.data?.d, required: true },
          { key: 'designationId', label: 'Designation', type: 'select', choices: org.data?.s, required: true },
          { key: 'locationId', label: 'Location', type: 'select', choices: org.data?.l, required: true },
          { key: 'managerId', label: 'Reporting manager', type: 'employee' },
        ]}
        onSubmit={async (v) => {
          const e: any = await http.post('/api/v1/employees', { ...v, managerId: v.managerId || null });
          await recordsApi(http, 'onboarding').update('cases', reg!.id, {
            ownerEmployeeId: e.id,
            ownerName: e.fullName,
            data: { ...reg!.data, employeeCode: e.employeeCode, employeeId: e.id },
            status: 'IN_PROGRESS',
          } as any);
          toast('success', `Employee ${e.employeeCode} created`);
          setReg(null);
          qc.invalidateQueries({ queryKey: ['rec', 'onboarding'] });
        }}
      />
    </>
  );
}
