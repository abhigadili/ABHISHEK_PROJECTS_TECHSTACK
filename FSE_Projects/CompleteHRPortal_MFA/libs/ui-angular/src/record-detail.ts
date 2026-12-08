import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import type { CollectionUi, FieldDef, RecordAttachment, RecordComment, RecordView } from '@hrp/api-contract';
import { statusLabel } from '@hrp/i18n';
import { download, fmtDate, fmtDateTime, fmtMoney, titleCase } from '@hrp/utils';
import { Host } from './host';
import { Records } from './records';
import { Directory } from './directory';
import { IconComponent, StatusChipComponent, TPipe } from './basics';
import { confirmDialog } from './confirm';
import { sanitizeHtml } from './rich-text';

const NEEDS_COMMENT = new Set(['REJECTED', 'CANCELLED', 'ESCALATED', 'ON_HOLD', 'WITHDRAWN', 'REOPENED']);
export const fieldValue = (f: FieldDef, r: RecordView): any =>
  f.core === 'title' ? r.title : f.core ? (r as any)[f.core] : r.data?.[f.key];

/** Right-hand side panel with details, workflow actions, timeline/comments and attachments of one record. */
@Component({
  selector: 'hrp-record-detail',
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatDialogModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatChipsModule,
    MatProgressBarModule,
    IconComponent,
    StatusChipComponent,
    TPipe,
  ],
  templateUrl: './record-detail.component.html',
  styles: [
    `
      :host {
        position: fixed;
        inset: 0;
        z-index: 1100;
        display: block;
      }
      .backdrop {
        position: absolute;
        inset: 0;
        background: rgba(15, 23, 42, 0.45);
        animation: fade 0.2s ease;
      }
      .panel {
        position: absolute;
        right: 0;
        top: 0;
        bottom: 0;
        width: min(560px, 100vw);
        background: var(--hrp-surface);
        box-shadow: var(--hrp-shadow-lg);
        display: flex;
        flex-direction: column;
        animation: slide 0.25s ease;
      }
      .head {
        display: flex;
        gap: 8px;
        align-items: flex-start;
        padding: 20px 20px 8px;
      }
      h2 {
        margin: 2px 0 8px;
        font-size: 20px;
        word-break: break-word;
      }
      .tabs {
        flex: 1;
        min-height: 0;
        overflow: hidden;
        display: flex;
        flex-direction: column;
      }
      .body {
        padding: 16px 20px;
        overflow: auto;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 14px;
      }
      .full {
        grid-column: 1/-1;
      }
      .k {
        font-size: 12px;
        color: var(--hrp-text-muted);
      }
      .tl {
        display: flex;
        gap: 10px;
        margin-bottom: 12px;
      }
      @keyframes slide {
        from {
          transform: translateX(40px);
          opacity: 0;
        }
        to {
          transform: none;
          opacity: 1;
        }
      }
      @keyframes fade {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
    `,
  ],
})
export class RecordDetailComponent implements OnChanges {
  private host = inject(Host);
  private recs = inject(Records);
  private dir = inject(Directory);
  private dialog = inject(MatDialog);
  @Input({ required: true }) ui!: CollectionUi;
  @Input({ required: true }) id!: string;
  @Output() close = new EventEmitter<void>();
  @Output() edit = new EventEmitter<RecordView>();
  @Output() changed = new EventEmitter<void>();
  rec = signal<RecordView | null>(null);
  timeline = signal<RecordComment[]>([]);
  files = signal<RecordAttachment[]>([]);
  loading = signal(false);
  busy = signal(false);
  tab = signal(0);
  assignee = signal('');
  commentText = '';
  fields = () => this.ui.fields.filter((f) => f.core !== 'title');
  value = fieldValue;
  safe = sanitizeHtml;
  arr = (v: unknown): string[] => (Array.isArray(v) ? v : []);
  label = (s: string) => statusLabel(this.host.locale(), s);
  danger = (s: string) => ['REJECTED', 'CANCELLED', 'WITHDRAWN', 'ESCALATED'].includes(s);
  dt = (v: string) => fmtDateTime(v, this.host.bcp47());
  kb = (n: number) => Math.max(1, Math.round(n / 1024));
  initials = (n: string) => (n || '?').slice(0, 2).toUpperCase();
  show(f: FieldDef, v: any): string {
    if (v === undefined || v === null || v === '') return '—';
    const l = this.host.bcp47();
    switch (f.type) {
      case 'money':
        return fmtMoney(v, l);
      case 'date':
        return fmtDate(v, l);
      case 'datetime':
        return fmtDateTime(v, l);
      case 'bool':
        return v ? 'Yes' : 'No';
      case 'select':
        return titleCase(String(v));
      case 'rating':
        return '★'.repeat(Number(v));
      default:
        return String(v);
    }
  }
  async ngOnChanges(c: SimpleChanges) {
    if (c['id'] || c['ui']) {
      this.tab.set(0);
      await this.load();
    }
  }
  async load() {
    this.loading.set(true);
    try {
      const r = await this.recs.get(this.ui.module, this.ui.name, this.id);
      this.rec.set(r);
      this.assignee.set(r.assigneeEmployeeId ? await this.dir.name(r.assigneeEmployeeId) : '');
      this.timeline.set(await this.recs.timeline(this.ui.module, this.ui.name, this.id));
      this.files.set(await this.recs.attachments(this.ui.module, this.ui.name, this.id));
    } catch (e: any) {
      this.host.toast('error', e.message);
    } finally {
      this.loading.set(false);
    }
  }
  async move(r: RecordView, to: string) {
    let reason = '';
    if (NEEDS_COMMENT.has(to)) {
      const c = await confirmDialog(this.dialog, {
        title: `→ ${this.label(to)}`,
        askReason: true,
        danger: this.danger(to),
      });
      if (!c) return;
      reason = c.reason;
    }
    this.busy.set(true);
    try {
      this.rec.set(await this.recs.transition(this.ui.module, this.ui.name, r.id, to, reason));
      this.host.toast('success', this.host.t('toast.transitioned'));
      this.timeline.set(await this.recs.timeline(this.ui.module, this.ui.name, r.id));
      this.changed.emit();
    } catch (e: any) {
      this.host.toast('error', e.message);
    } finally {
      this.busy.set(false);
    }
  }
  async addComment(r: RecordView) {
    this.busy.set(true);
    try {
      await this.recs.comment(this.ui.module, this.ui.name, r.id, this.commentText);
      this.commentText = '';
      this.timeline.set(await this.recs.timeline(this.ui.module, this.ui.name, r.id));
    } catch (e: any) {
      this.host.toast('error', e.message);
    } finally {
      this.busy.set(false);
    }
  }
  async upload(r: RecordView, ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0];
    if (!f) return;
    this.busy.set(true);
    try {
      await this.recs.attach(this.ui.module, this.ui.name, r.id, f);
      this.host.toast('success', this.host.t('toast.uploaded'));
      this.files.set(await this.recs.attachments(this.ui.module, this.ui.name, r.id));
    } catch (e: any) {
      this.host.toast('error', e.message);
    } finally {
      this.busy.set(false);
      (ev.target as HTMLInputElement).value = '';
    }
  }
  async dl(r: RecordView, a: RecordAttachment) {
    download(await this.recs.download(this.ui.module, this.ui.name, r.id, a.id), a.fileName);
    this.host.toast('info', this.host.t('toast.downloaded'));
  }
  async remove(r: RecordView) {
    const c = await confirmDialog(this.dialog, {
      title: this.host.t('common.confirm'),
      text: this.host.t('common.confirmDelete'),
      danger: true,
      confirmLabel: this.host.t('common.delete'),
    });
    if (!c) return;
    try {
      await this.recs.remove(this.ui.module, this.ui.name, r.id);
      this.host.toast('success', this.host.t('toast.deleted'));
      this.changed.emit();
      this.close.emit();
    } catch (e: any) {
      this.host.toast('error', e.message);
    }
  }
}
