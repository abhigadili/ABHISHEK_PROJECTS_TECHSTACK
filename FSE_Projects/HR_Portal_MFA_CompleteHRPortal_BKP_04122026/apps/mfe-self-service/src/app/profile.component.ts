import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import type { CrudConfig, Employee } from '@hrp/api-contract';
import { Api, CrudPageComponent, Directory, Host, IconComponent, PageHeaderComponent, RecordWorkspaceComponent, StatusChipComponent, openForm, type OrgRefs } from '@hrp/ui-angular';
import { fmtDate } from '@hrp/utils';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';

const TABS = ['personal', 'emergency', 'addresses', 'family', 'education', 'employment', 'skills', 'bank', 'tax', 'requests'] as const;

@Component({
  selector: 'ess-profile', standalone: true,
  imports: [MatButtonModule, MatTabsModule, CrudPageComponent, IconComponent, PageHeaderComponent, RecordWorkspaceComponent, StatusChipComponent],
  template: `
    <div class="hrp-page" style="gap:12px;padding-bottom:0"><hrp-page-header title="My Profile" subtitle="Your personal, contact, education, employment and payment details." />
      @if (emp(); as e) {
        <section class="hrp-card head">
          <label class="photo" title="Change photo"><img [src]="photo() || ''" [hidden]="!photo()" alt="" /><span [hidden]="!!photo()" class="ini">{{ initials() }}</span><input type="file" accept="image/*" hidden (change)="upload($event)" /><span class="cam"><hrp-icon name="photo_camera" [size]="16" /></span></label>
          <div style="min-width:0"><h2 style="margin:0 0 4px;font-size:22px">{{ e.fullName }}</h2><div class="hrp-muted">{{ e.employeeCode }} · {{ org()?.designations?.[e.designationId ?? ''] }} · {{ org()?.departments?.[e.departmentId ?? ''] }}</div><div style="margin-top:6px"><hrp-status-chip [status]="e.status" /></div></div>
        </section>
      }
      <mat-tab-group [selectedIndex]="index()" (selectedIndexChange)="select($event)" animationDuration="120ms" mat-stretch-tabs="false" mat-align-tabs="start">
        <mat-tab label="Personal & contact" /><mat-tab label="Emergency contacts" /><mat-tab label="Addresses" /><mat-tab label="Family & dependents" /><mat-tab label="Education" /><mat-tab label="Employment history" /><mat-tab label="Skills & certifications" /><mat-tab label="Bank details" /><mat-tab label="Tax information" /><mat-tab label="Change requests" />
      </mat-tab-group></div>
    @switch (index()) {
      @case (0) { @if (emp(); as e) { <div class="hrp-page" style="padding-top:12px"><section class="hrp-card"><div class="hrp-row" style="margin-bottom:12px"><h2 style="margin:0">Personal information</h2><span class="hrp-spacer"></span><button mat-stroked-button (click)="editContact()"><hrp-icon name="edit" /> Update contact</button></div>
          <div class="hrp-grid cols-3">@for (f of personal(); track f[0]) { <div><div class="hrp-muted" style="font-size:12px">{{ f[0] }}</div><div>{{ f[1] || '—' }}</div></div> }</div></section>
          <section class="hrp-card"><h2>Employment</h2><div class="hrp-grid cols-3">@for (f of employment(); track f[0]) { <div><div class="hrp-muted" style="font-size:12px">{{ f[0] }}</div><div>{{ f[1] || '—' }}</div></div> }</div>
            <p class="hrp-muted" style="margin-top:12px">Name, date of birth and organisation fields are changed through a <a (click)="select(9)" style="cursor:pointer">profile change request</a> so HR can verify them.</p></section></div> } }
      @case (1) { @if (emergency(); as c) { <hrp-crud-page [cfg]="c" /> } }
      @case (2) { @if (addresses(); as c) { <hrp-crud-page [cfg]="c" /> } }
      @case (3) { <hrp-record-workspace module="profile" collection="dependents" /> }
      @case (4) { @if (education(); as c) { <hrp-crud-page [cfg]="c" /> } }
      @case (5) { @if (experience(); as c) { <hrp-crud-page [cfg]="c" /> } @if (profileHistory().length || statusHistory().length) { <div class="hrp-page" style="padding-top:0"><section class="hrp-card"><h2>Profile change log</h2>@for (h of profileHistory().slice(0, 8); track h['id']) { <div class="hrp-row" style="padding:4px 0;font-size:13px"><span class="hrp-chip">{{ h['field'] ?? h['changeType'] }}</span><span class="hrp-muted">{{ h['oldValue'] }} → {{ h['newValue'] }}</span></div> }@for (h of statusHistory().slice(0, 5); track h['id']) { <div class="hrp-row" style="padding:4px 0;font-size:13px"><hrp-status-chip [status]="h['toStatus'] ?? h['status']" /><span class="hrp-muted">{{ h['reason'] }}</span></div> }</section></div> } @if (history().length) { <div class="hrp-page" style="padding-top:0"><section class="hrp-card"><h2>Company history</h2>@for (h of history(); track h['id']) { <div class="hrp-row" style="padding:6px 0"><hrp-status-chip [status]="h['changeType']" /><span>{{ h['effectiveDate'] }}</span><span class="hrp-muted">{{ h['remarks'] || h['reason'] || '' }}</span></div> }</section></div> } }
      @case (6) { <hrp-record-workspace module="learning" collection="skills" /><hrp-record-workspace module="learning" collection="certifications" /> }
      @case (7) { <div class="hrp-page" style="padding-top:12px"><section class="hrp-card"><div class="hrp-row" style="margin-bottom:12px"><h2 style="margin:0">Bank account</h2><span class="hrp-spacer"></span><button mat-flat-button (click)="editBank()"><hrp-icon name="edit" /> {{ bank() ? 'Update' : 'Add' }} bank details</button></div>
          @if (bank(); as b) { <div class="hrp-grid cols-3">@for (f of bankFields(b); track f[0]) { <div><div class="hrp-muted" style="font-size:12px">{{ f[0] }}</div><div>{{ f[1] || '—' }}</div></div> }</div><p class="hrp-muted" style="margin-top:12px">Account number is masked; the full number is stored encrypted.</p> } @else { <div class="hrp-muted">No bank details yet.</div> }</section></div> }
      @case (8) { <hrp-record-workspace module="profile" collection="tax-info" /> }
      @case (9) { <hrp-record-workspace module="profile" collection="change-requests" /> }
    }`,
  styles: [`.head{display:flex;gap:18px;align-items:center}.photo{position:relative;width:72px;height:72px;border-radius:50%;overflow:hidden;cursor:pointer;background:var(--hrp-primary-soft);display:grid;place-items:center;flex:none} .photo img{width:100%;height:100%;object-fit:cover}.ini{font-weight:700;font-size:22px;color:var(--hrp-primary-soft-text)}
    .cam{position:absolute;right:0;bottom:0;background:var(--hrp-primary);color:#fff;border-radius:50%;width:24px;height:24px;display:grid;place-items:center}`],
})
export class ProfileComponent implements OnInit {
  private api = inject(Api);
  private host = inject(Host);
  private dir = inject(Directory);
  private dialog = inject(MatDialog);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private params = toSignal(this.route.queryParamMap, { initialValue: this.route.snapshot.queryParamMap });
  index = computed(() => { const i = TABS.indexOf((this.params().get('tab') ?? 'personal') as (typeof TABS)[number]); return i < 0 ? 0 : i; });
  emp = signal<Employee | null>(null);
  org = signal<OrgRefs | null>(null);
  bank = signal<any>(null);
  history = signal<any[]>([]);
  profileHistory = signal<any[]>([]);
  statusHistory = signal<any[]>([]);
  photo = signal('');
  initials = computed(() => (this.emp()?.fullName ?? '').split(' ').map((p) => p[0]).slice(0, 2).join(''));
  private id = () => this.host.user()?.employeeId ?? '';
  select(i: number) { this.router.navigate([], { relativeTo: this.route, queryParams: { tab: TABS[i] }, queryParamsHandling: 'merge', replaceUrl: true }); }
  personal = computed(() => { const e = this.emp(); const l = this.host.bcp47(); return e ? [['Full name', e.fullName], ['Work email', e.workEmail], ['Phone', e.contact?.phone], ['Personal email', e.contact?.personalEmail], ['Date of birth', fmtDate(e.dateOfBirth, l)], ['Gender', e.gender], ['Marital status', e.maritalStatus], ['Nationality', e.nationality], ['Blood group', e.bloodGroup]] : []; });
  employment = computed(() => { const e = this.emp(); const o = this.org(); const l = this.host.bcp47(); return e ? [['Employee ID', e.employeeCode], ['Department', o?.departments[e.departmentId ?? '']], ['Designation', o?.designations[e.designationId ?? '']], ['Location', o?.locations[e.locationId ?? '']], ['Joining date', fmtDate(e.joiningDate, l)], ['Employment type', e.employmentType], ['Notice period', e.noticePeriodDays ? `${e.noticePeriodDays} days` : ''], ['PAN', e.panMasked]] : []; });
  bankFields = (b: any) => [['Bank', b.bankName], ['Branch', b.branch], ['Account holder', b.accountHolderName], ['Account number', b.accountNumberMasked ?? b.accountNumber], ['IFSC', b.ifscCode], ['Type', b.accountType]];
  private sub = (paths: { list: string; one: (id: string) => string }, singular: string, title: string, columns: CrudConfig['columns'], fields: CrudConfig['fields']): CrudConfig => ({ title, singular, hideHeader: false, list: { path: paths.list }, columns, fields, create: { path: paths.list }, update: { path: (r) => paths.one(r['id']) }, remove: { path: (r) => paths.one(r['id']) } });
  emergency = computed(() => this.emp() && this.sub({ list: `/api/v1/employees/${this.id()}/emergency-contacts`, one: (x) => `/api/v1/employees/${this.id()}/emergency-contacts/${x}` }, 'Contact', 'Emergency contacts', [{ key: 'name', header: 'Name' }, { key: 'relationship', header: 'Relationship' }, { key: 'phone', header: 'Phone' }, { key: 'email', header: 'Email' }, { key: 'primaryContact', header: 'Primary', type: 'bool' }],
    [{ key: 'name', label: 'Name', type: 'text', required: true }, { key: 'relationship', label: 'Relationship', type: 'text', required: true }, { key: 'phone', label: 'Phone', type: 'text', required: true }, { key: 'alternatePhone', label: 'Alternate phone', type: 'text' }, { key: 'email', label: 'Email', type: 'email' }, { key: 'primaryContact', label: 'Primary contact', type: 'bool' }]));
  addresses = computed(() => this.emp() && this.sub({ list: `/api/v1/employees/${this.id()}/addresses`, one: (x) => `/api/v1/employees/${this.id()}/addresses/${x}` }, 'Address', 'Addresses', [{ key: 'type', header: 'Type' }, { key: 'line1', header: 'Address' }, { key: 'city', header: 'City' }, { key: 'state', header: 'State' }, { key: 'postalCode', header: 'PIN' }, { key: 'primaryAddress', header: 'Primary', type: 'bool' }],
    [{ key: 'type', label: 'Type', type: 'select', options: ['CURRENT', 'PERMANENT', 'OFFICE', 'MAILING'], required: true }, { key: 'line1', label: 'Address line 1', type: 'text', required: true, full: true }, { key: 'line2', label: 'Address line 2', type: 'text', full: true }, { key: 'city', label: 'City', type: 'text', required: true }, { key: 'state', label: 'State', type: 'text' }, { key: 'country', label: 'Country', type: 'text' }, { key: 'postalCode', label: 'PIN code', type: 'text' }, { key: 'primaryAddress', label: 'Primary address', type: 'bool' }]));
  education = computed(() => this.emp() && this.sub({ list: `/api/v1/employees/${this.id()}/education`, one: (x) => `/api/v1/employees/${this.id()}/education/${x}` }, 'Qualification', 'Education', [{ key: 'degree', header: 'Degree' }, { key: 'institution', header: 'Institution' }, { key: 'fieldOfStudy', header: 'Field' }, { key: 'endYear', header: 'Year' }, { key: 'grade', header: 'Grade' }],
    [{ key: 'degree', label: 'Degree', type: 'text', required: true }, { key: 'institution', label: 'Institution', type: 'text', required: true }, { key: 'fieldOfStudy', label: 'Field of study', type: 'text' }, { key: 'startYear', label: 'Start year', type: 'number' }, { key: 'endYear', label: 'End year', type: 'number' }, { key: 'grade', label: 'Grade / CGPA', type: 'text' }]));
  experience = computed(() => this.emp() && this.sub({ list: `/api/v1/employees/${this.id()}/experience`, one: (x) => `/api/v1/employees/${this.id()}/experience/${x}` }, 'Experience', 'Previous employment', [{ key: 'company', header: 'Company' }, { key: 'jobTitle', header: 'Title' }, { key: 'startDate', header: 'From', type: 'date' }, { key: 'endDate', header: 'To', type: 'date' }],
    [{ key: 'company', label: 'Company', type: 'text', required: true }, { key: 'jobTitle', label: 'Job title', type: 'text', required: true }, { key: 'startDate', label: 'Start date', type: 'date', required: true }, { key: 'endDate', label: 'End date', type: 'date' }, { key: 'description', label: 'Description', type: 'textarea' }]));
  async ngOnInit() {
    this.org.set(await this.dir.org().catch(() => null));
    const e = await this.api.safe<Employee>('/api/v1/employees/me'); this.emp.set(e);
    if (e) { this.bank.set(await this.api.safe(`/api/v1/employees/${e.id}/bank-details`)); this.history.set((await this.api.safe<any[]>(`/api/v1/employees/${e.id}/employment-history`)) ?? []); this.profileHistory.set((await this.api.safe<any[]>(`/api/v1/employees/${e.id}/profile-history`)) ?? []); this.statusHistory.set((await this.api.safe<any[]>(`/api/v1/employees/${e.id}/status-history`)) ?? []); this.loadPhoto(); }
  }
  async loadPhoto() {
    const docs = (await this.api.safe<any[]>('/api/v1/documents/me')) ?? [];
    const p = docs.find((d) => d.categoryCode === 'PHOTO' && d.currentVersion !== false);
    if (p) try { this.photo.set(URL.createObjectURL(await this.api.blob(`/api/v1/documents/${p.id}/download`))); } catch { /* ignore */ }
  }
  async upload(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0]; if (!f) return;
    const fd = new FormData(); fd.append('file', f);
    try { await this.api.upload(`/api/v1/documents?categoryCode=PHOTO&title=Profile%20photo`, fd); this.host.toast('success', this.host.t('toast.uploaded')); this.photo.set(URL.createObjectURL(f)); } catch (e: any) { this.host.toast('error', e.message); }
  }
  async editContact() {
    const e = this.emp()!;
    await openForm(this.dialog, { title: 'Update contact details', fields: [{ key: 'phone', label: 'Phone', type: 'text' }, { key: 'alternatePhone', label: 'Alternate phone', type: 'text' }, { key: 'personalEmail', label: 'Personal email', type: 'email', full: true }], defaults: { ...(e.contact ?? {}) },
      onSubmit: async (v) => { const r = await this.api.put<Employee>('/api/v1/employees/me/contact', { contact: { phone: v['phone'] || null, alternatePhone: v['alternatePhone'] || null, personalEmail: v['personalEmail'] || null } }); this.emp.set(r); this.host.toast('success', this.host.t('toast.updated')); } });
  }
  async editBank() {
    const id = this.id(); const b = this.bank() ?? {};
    await openForm(this.dialog, { title: 'Bank account', fields: [{ key: 'bankName', label: 'Bank', type: 'text', required: true }, { key: 'branch', label: 'Branch', type: 'text' }, { key: 'accountHolderName', label: 'Account holder', type: 'text', required: true }, { key: 'accountNumber', label: 'Account number', type: 'text', required: true }, { key: 'ifscCode', label: 'IFSC', type: 'text', required: true }, { key: 'accountType', label: 'Type', type: 'select', options: ['SAVINGS', 'CURRENT', 'SALARY'] }], defaults: { ...b, accountNumber: '' },
      onSubmit: async (v) => { await this.api.put(`/api/v1/employees/${id}/bank-details`, v); this.bank.set(await this.api.safe(`/api/v1/employees/${id}/bank-details`)); this.host.toast('success', this.host.t('toast.saved')); } });
  }
}
