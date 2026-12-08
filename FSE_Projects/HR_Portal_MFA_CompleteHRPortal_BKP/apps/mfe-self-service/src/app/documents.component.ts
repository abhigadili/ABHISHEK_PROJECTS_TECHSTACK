import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import type { CrudConfig } from '@hrp/api-contract';
import { Api, CrudPageComponent, Host, IconComponent, PageHeaderComponent, StatCardComponent, openForm, confirmDialog } from '@hrp/ui-angular';
import { download, fmtDate } from '@hrp/utils';

@Component({
  selector: 'ess-documents', standalone: true, imports: [MatButtonModule, MatTabsModule, CrudPageComponent, IconComponent, PageHeaderComponent, StatCardComponent],
  template: `<div class="hrp-page"><hrp-page-header title="My Documents" subtitle="Upload personal documents, download employment letters and track verification and expiry.">
      <button mat-flat-button (click)="uploadDoc()"><hrp-icon name="upload_file" /> Upload document</button></hrp-page-header>
    <div class="hrp-grid cols-4">
      <hrp-stat-card label="Documents" [value]="docs().length" icon="folder" />
      <hrp-stat-card label="Verified" [value]="count('VERIFIED') + count('APPROVED')" icon="verified" tone="success" />
      <hrp-stat-card label="Pending verification" [value]="count('PENDING') + count('UPLOADED')" icon="hourglass_top" tone="warning" />
      <hrp-stat-card label="Expiring ≤ 60 days" [value]="expiring()" icon="event_busy" tone="danger" hint="reminders appear in your notifications" />
    </div>
    @if (cfg(); as c) { <hrp-crud-page [cfg]="c" [reloadKey]="key()" /> }</div>`,
})
export class DocumentsComponent implements OnInit {
  private api = inject(Api);
  private host = inject(Host);
  private dialog = inject(MatDialog);
  docs = signal<any[]>([]);
  cats = signal<any[]>([]);
  key = signal(0);
  count = (s: string) => this.docs().filter((d) => d.status === s).length;
  expiring = computed(() => this.docs().filter((d) => d.expiryDate && new Date(d.expiryDate).getTime() < Date.now() + 60 * 864e5).length);
  cfg = computed<CrudConfig>(() => ({
    title: 'Documents', singular: 'Document', hideHeader: true, canWrite: false, list: { path: '/api/v1/documents/me' },
    columns: [{ key: 'title', header: 'Title' }, { key: 'categoryCode', header: 'Category' }, { key: 'fileName', header: 'File' }, { key: 'status', header: 'Status', type: 'status' }, { key: 'expiryDate', header: 'Expires', type: 'date' }, { key: 'createdAt', header: 'Uploaded', value: (r) => fmtDate(r['createdAt'], this.host.bcp47()) }],
    fields: [],
    rowActions: [{ label: 'Download', icon: 'download', run: async (r) => { download(await this.api.blob(`/api/v1/documents/${r['id']}/download`), r['fileName']); return 'Download started'; } }],
  }));
  async ngOnInit() { this.cats.set((await this.api.safe<any[]>('/api/v1/documents/categories')) ?? []); this.load(); }
  async load() { this.docs.set((await this.api.safe<any[]>('/api/v1/documents/me')) ?? []); }
  async uploadDoc() {
    const cats = this.cats().filter((c) => c.selfUploadAllowed && c.active !== false);
    const file = await this.pick(); if (!file) return;
    await openForm(this.dialog, { title: `Upload ${file.name}`, fields: [{ key: 'categoryCode', label: 'Document type', type: 'select', required: true, choices: cats.map((c) => ({ value: c.code, label: c.name })) }, { key: 'title', label: 'Title', type: 'text', required: true }, { key: 'expiryDate', label: 'Expiry date (if any)', type: 'date' }], defaults: { title: file.name.replace(/\.[^.]+$/, '') },
      onSubmit: async (v) => { const fd = new FormData(); fd.append('file', file); const q = new URLSearchParams({ categoryCode: String(v['categoryCode']), title: String(v['title']) }); if (v['expiryDate']) q.set('expiryDate', String(v['expiryDate'])); await this.api.upload(`/api/v1/documents?${q.toString()}`, fd); this.host.toast('success', this.host.t('toast.uploaded')); await this.load(); this.key.update((k) => k + 1); } });
    void confirmDialog;
  }
  private pick(): Promise<File | null> { return new Promise((res) => { const i = document.createElement('input'); i.type = 'file'; i.onchange = () => res(i.files?.[0] ?? null); i.click(); }); }
}
