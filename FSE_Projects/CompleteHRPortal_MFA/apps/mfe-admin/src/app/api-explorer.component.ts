import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { ApiDialog } from './api-explorer-dialogs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ENDPOINTS, type EndpointInfo } from '@hrp/api-contract';
import { IconComponent, PageHeaderComponent, StatCardComponent } from '@hrp/ui-angular';

/** Admin-only endpoint inventory with integration coverage + a controlled "try it" console (never bypasses auth). */
@Component({
  selector: 'adm-api-explorer',
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    PageHeaderComponent,
    IconComponent,
    StatCardComponent,
  ],
  styles: [
    `
      .act {
        white-space: nowrap;
        text-align: right;
      }
      .act .sm {
        height: 32px;
        margin-left: 6px;
        font-size: 12.5px;
        padding: 0 12px;
      }
      tr td {
        vertical-align: middle;
      }
    `,
  ],
  templateUrl: './api-explorer.component.html',
})
export class ApiExplorerComponent {
  private dialog = inject(MatDialog);
  all = ENDPOINTS;
  services = [...new Set(ENDPOINTS.map((e) => e.service))].sort();
  q = signal('');
  svc = signal('');
  st = signal('');
  rows = computed(() => {
    const q = this.q().toLowerCase();
    return this.all
      .filter(
        (e) =>
          (!this.svc() || e.service === this.svc()) &&
          (!this.st() || e.status === this.st()) &&
          (!q || (e.path + e.frontend).toLowerCase().includes(q))
      )
      .slice(0, 400);
  });
  count = (s: string) => this.all.filter((e) => e.status === s).length;
  pct = () =>
    `${this.all.length ? Math.floor((this.count('integrated') / this.all.length) * 100) : 0}% of all endpoints`;
  private open(e: EndpointInfo, tryNow: boolean) {
    this.dialog.open(ApiDialog, {
      data: { ep: e, tryNow },
      width: '920px',
      maxWidth: '96vw',
      autoFocus: false,
      panelClass: 'hrp-wide-dialog',
    });
  }
  preview(e: EndpointInfo) {
    this.open(e, false);
  }
  tryNow(e: EndpointInfo) {
    this.open(e, true);
  }
}
