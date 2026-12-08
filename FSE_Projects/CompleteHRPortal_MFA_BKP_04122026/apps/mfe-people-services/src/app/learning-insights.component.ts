import { Component, OnInit, inject, signal } from '@angular/core';
import { Api, ChartCardComponent, Directory, Records, StatCardComponent, barOption, donutOption, Host } from '@hrp/ui-angular';
import { STATUS_TONE, type RecordView } from '@hrp/api-contract';
import { statusLabel } from '@hrp/i18n';
import type { EChartsOption } from 'echarts';

@Component({
  selector: 'hps-learning-insights', standalone: true, imports: [ChartCardComponent, StatCardComponent],
  template: `<div class="hrp-page">
    <div class="hrp-grid cols-4">
      <hrp-stat-card label="Courses" [value]="courses()" icon="school" [loading]="loading()" />
      <hrp-stat-card label="Enrolments" [value]="enrolTotal()" icon="assignment_ind" tone="info" [loading]="loading()" />
      <hrp-stat-card label="Completion rate" [value]="completion()" icon="task_alt" tone="success" [loading]="loading()" />
      <hrp-stat-card label="Certifications expiring ≤ 90d" [value]="expiring()" icon="workspace_premium" tone="warning" [loading]="loading()" />
    </div>
    <div class="hrp-grid cols-2">
      <hrp-chart-card title="Enrolments by status" [option]="statusOpt()" [loading]="loading()" [empty]="!enrolTotal()" />
      <hrp-chart-card title="Training mix (courses by type)" [option]="mixOpt()" [loading]="loading()" [empty]="!courses()" />
    </div>
    <hrp-chart-card title="Skill-gap analysis (team average level vs required)" subtitle="Average proficiency per skill area compared with role requirements" [option]="gapOpt()" [loading]="loading()" [empty]="!gapCount()" [height]="320" />
  </div>`,
})
export class LearningInsightsComponent implements OnInit {
  private recs = inject(Records);
  private api = inject(Api);
  private host = inject(Host);
  loading = signal(true);
  courses = signal(0); enrolTotal = signal(0); completion = signal('—'); expiring = signal(0); gapCount = signal(0);
  statusOpt = signal<EChartsOption>({}); mixOpt = signal<EChartsOption>({}); gapOpt = signal<EChartsOption>({});
  async ngOnInit() {
    try {
      const [cs, es, certs, skills, reqs] = await Promise.all([
        this.recs.stats('learning', 'courses').catch(() => null), this.recs.stats('learning', 'enrollments').catch(() => null),
        this.recs.list('learning', 'certifications', { size: 200 }).catch(() => null), this.recs.list('learning', 'skills', { size: 200 }).catch(() => null), this.recs.list('learning', 'skill-requirements', { size: 100 }).catch(() => null),
      ]);
      this.courses.set(cs?.total ?? 0);
      this.enrolTotal.set(es?.total ?? 0);
      const done = es?.byStatus.find((b) => b.status === 'COMPLETED')?.count ?? 0;
      this.completion.set(es?.total ? `${Math.round((done / es.total) * 100)}%` : '—');
      const in90 = Date.now() + 90 * 864e5;
      this.expiring.set((certs?.content ?? []).filter((c: RecordView) => c.dueDate && new Date(c.dueDate).getTime() < in90).length);
      this.statusOpt.set(donutOption((es?.byStatus ?? []).map((b) => ({ name: statusLabel(this.host.locale(), b.status), value: b.count }))));
      this.mixOpt.set(barOption((cs?.byCategory ?? []).map((b) => ({ name: b.key.replace(/_/g, ' '), courses: b.count })), [{ key: 'courses', label: 'Courses' }]));
      const avg = new Map<string, { sum: number; n: number }>();
      for (const s of skills?.content ?? []) { const k = s.category ?? s.title; const v = Number(s.data?.['level'] ?? 0); const a = avg.get(k) ?? { sum: 0, n: 0 }; a.sum += v; a.n++; avg.set(k, a); }
      const need = new Map<string, number>();
      for (const r of reqs?.content ?? []) for (const t of (r.data?.['skills'] as string[] | undefined) ?? []) { const [name, lvl] = t.split(':'); need.set(name.trim(), Math.max(need.get(name.trim()) ?? 0, Number(lvl ?? r.data?.['minLevel'] ?? 3))); }
      const names = [...new Set([...avg.keys(), ...need.keys()])].slice(0, 12);
      this.gapCount.set(names.length);
      this.gapOpt.set(barOption(names.map((n) => ({ name: n.replace(/_/g, ' '), have: +((avg.get(n)?.sum ?? 0) / (avg.get(n)?.n || 1)).toFixed(1), need: need.get(n) ?? 0 })), [{ key: 'have', label: 'Team average' }, { key: 'need', label: 'Required' }]));
      void this.api; void STATUS_TONE;
    } finally { this.loading.set(false); }
  }
}
