import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import {
  Api,
  Directory,
  Host,
  IconComponent,
  PageHeaderComponent,
  StatusChipComponent,
  type DirEntry,
  type OrgRefs,
  EmptyComponent,
} from '@hrp/ui-angular';

interface Node {
  e: DirEntry;
  kids: Node[];
}

@Component({
  selector: 'ess-directory',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    FormsModule,
    MatButtonToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDialogModule,
    IconComponent,
    PageHeaderComponent,
    StatusChipComponent,
    EmptyComponent,
  ],
  templateUrl: './directory.component.html',
  styles: [
    `
      .card {
        display: flex;
        gap: 14px;
        cursor: pointer;
        transition: transform 0.15s, box-shadow 0.15s;
      }
      .card:hover {
        transform: translateY(-2px);
        box-shadow: var(--hrp-shadow);
      }
      .big {
        width: 48px;
        height: 48px;
        font-size: 16px;
      }
      .huge {
        width: 84px;
        height: 84px;
        font-size: 28px;
      }
      .tree,
      .tree ul {
        list-style: none;
        margin: 0;
        padding-left: 26px;
      }
      .tree {
        padding-left: 0;
      }
      .node {
        padding: 6px 8px;
        border-radius: 10px;
        cursor: pointer;
      }
      .node:hover {
        background: var(--hrp-surface-2);
      }
      .tg {
        width: 22px;
        border: 0;
        background: transparent;
        cursor: pointer;
        color: var(--hrp-text-muted);
      }
      .backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.45);
        z-index: 1100;
      }
      .panel {
        position: fixed;
        right: 0;
        top: 0;
        bottom: 0;
        width: min(420px, 100vw);
        background: var(--hrp-surface);
        z-index: 1101;
        padding: 24px;
        overflow: auto;
        box-shadow: var(--hrp-shadow-lg);
      }
      .x {
        position: absolute;
        right: 12px;
        top: 12px;
        border: 0;
        background: transparent;
        cursor: pointer;
        color: var(--hrp-text-muted);
      }
      .kv {
        display: grid;
        grid-template-columns: 110px 1fr;
        gap: 8px 12px;
        margin: 20px 0;
        font-size: 13.5px;
      }
      .kv span {
        color: var(--hrp-text-muted);
      }
      h3 {
        font-size: 14px;
      }
    `,
  ],
})
export class DirectoryComponent implements OnInit, OnDestroy {
  private off?: () => void;
  ngOnDestroy() {
    this.off?.();
  }
  private api = inject(Api);
  private dir = inject(Directory);
  private host = inject(Host);
  all = signal<DirEntry[]>([]);
  org = signal<OrgRefs | null>(null);
  q = signal('');
  dept = signal('');
  loc = signal('');
  desig = signal('');
  view = signal<'cards' | 'hierarchy' | 'az'>('cards');
  groups = signal<[string, DirEntry[]][]>([]);
  sel = signal<DirEntry | null>(null);
  team = signal<any[]>([]);
  managerName = signal('');
  onLeave = signal(false);
  collapsed = signal(new Set<string>());
  depts = computed(() => Object.entries(this.org()?.departments ?? {}).sort((a, b) => a[1].localeCompare(b[1])));
  locs = computed(() => Object.entries(this.org()?.locations ?? {}));
  desigs = computed(() => Object.entries(this.org()?.designations ?? {}).sort((a, b) => a[1].localeCompare(b[1])));
  filtered = computed(() => {
    const q = this.q().toLowerCase();
    return this.all().filter(
      (e) =>
        (!this.dept() || e.departmentId === this.dept()) &&
        (!this.loc() || e.locationId === this.loc()) &&
        (!this.desig() || e.designationId === this.desig()) &&
        (!q || `${e.fullName} ${e.workEmail} ${e.employeeCode}`.toLowerCase().includes(q))
    );
  });
  roots = computed<Node[]>(() => {
    const list = this.all() as (DirEntry & { managerId?: string })[];
    const nodes = new Map(list.map((e) => [e.id, { e, kids: [] as Node[] }]));
    const roots: Node[] = [];
    for (const n of nodes.values()) {
      const m = (n.e as any).managerId;
      if (m && nodes.has(m)) nodes.get(m)!.kids.push(n);
      else roots.push(n);
    }
    return roots;
  });
  ini = (n: string) =>
    (n || '?')
      .split(' ')
      .map((p) => p[0])
      .slice(0, 2)
      .join('');
  toggle(id: string) {
    this.collapsed.update((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }
  async ngOnInit() {
    this.org.set(await this.dir.org().catch(() => null));
    this.all.set(Object.values(await this.dir.map(true)));
    const sync = () => this.q.set(new URLSearchParams(this.host.ctx.location().search).get('q') ?? '');
    sync();
    this.view.set('cards');
    this.off = this.host.ctx.onLocationChange(() => this.host.ctx.location().pathname.includes('/directory') && sync()); // global-search navigation while the page is already open
    this.dir
      .grouped()
      .then((g) => this.groups.set(Object.entries(g.byInitial)))
      .catch(() => undefined);
  }
  async open(e: DirEntry) {
    this.sel.set(e);
    this.team.set([]);
    this.managerName.set('');
    this.onLeave.set(false);
    this.team.set((await this.api.safe<any[]>(`/api/v1/employees/${e.id}/team`)) ?? []);
    const m = (e as any).managerId;
    if (m) this.managerName.set(await this.dir.name(m));
    const today = new Date().toISOString().slice(0, 10);
    const cal = await this.api.safe<any[]>('/api/v1/leaves/calendar/team', { from: today, to: today });
    this.onLeave.set(!!cal?.some((c) => c.employeeId === e.id && c.status === 'APPROVED'));
  }
}
