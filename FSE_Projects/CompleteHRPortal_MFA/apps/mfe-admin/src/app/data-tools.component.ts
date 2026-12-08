import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import * as XLSX from 'xlsx';
import type { Employee, PageOf } from '@hrp/api-contract';
import { Api, Directory, Host, IconComponent, PageHeaderComponent, RecordWorkspaceComponent } from '@hrp/ui-angular';
import { download, today } from '@hrp/utils';

interface Result {
  row: number;
  name: string;
  ok: boolean;
  message: string;
}

/** Employee data import (CSV/XLSX) and export (CSV/XLSX) with an import/export job log. */
@Component({
  selector: 'adm-data',
  standalone: true,
  imports: [MatButtonModule, MatProgressBarModule, PageHeaderComponent, IconComponent, RecordWorkspaceComponent],
  templateUrl: './data-tools.component.html',
})
export class DataToolsComponent {
  private api = inject(Api);
  private host = inject(Host);
  private dir = inject(Directory);
  busy = signal(false);
  progress = signal(0);
  results = signal<Result[]>([]);
  okCount = () => this.results().filter((r) => r.ok).length;
  private async all(): Promise<Employee[]> {
    const out: Employee[] = [];
    for (let p = 0; ; p++) {
      const r = await this.api.get<PageOf<Employee>>('/api/v1/employees', {
        page: p,
        size: 100,
        sort: 'firstName,asc',
      });
      out.push(...r.content);
      if (r.last) break;
    }
    return out;
  }
  async exportRows(kind: 'xlsx' | 'csv') {
    this.busy.set(true);
    try {
      const [emps, org] = await Promise.all([this.all(), this.dir.org()]);
      const rows = emps.map((e) => ({
        employeeCode: e.employeeCode,
        firstName: e.firstName,
        lastName: e.lastName,
        workEmail: e.workEmail,
        dateOfBirth: e.dateOfBirth ?? '',
        gender: e.gender ?? '',
        employmentType: e.employmentType ?? '',
        joiningDate: e.joiningDate,
        status: e.status,
        department: org.departments[e.departmentId ?? ''] ?? '',
        designation: org.designations[e.designationId ?? ''] ?? '',
        location: org.locations[e.locationId ?? ''] ?? '',
        phone: e.contact?.phone ?? '',
      }));
      const ws = XLSX.utils.json_to_sheet(rows);
      if (kind === 'csv')
        download(new Blob([XLSX.utils.sheet_to_csv(ws)], { type: 'text/csv' }), `employees-${today()}.csv`);
      else {
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Employees');
        XLSX.writeFile(wb, `employees-${today()}.xlsx`);
      }
      await this.log('EXPORT', rows.length, kind.toUpperCase());
      this.host.toast('success', `${rows.length} employees exported`);
    } catch (e: any) {
      this.host.toast('error', e.message);
    } finally {
      this.busy.set(false);
    }
  }
  template() {
    const ws = XLSX.utils.json_to_sheet([
      {
        firstName: 'Jane',
        lastName: 'Doe',
        workEmail: 'jane.doe@acme.example',
        dateOfBirth: '1995-05-17',
        gender: 'FEMALE',
        employmentType: 'FULL_TIME',
        joiningDate: today(),
        department: 'Engineering',
        designation: 'Software Engineer',
        location: 'Hyderabad HQ',
      },
    ]);
    download(new Blob([XLSX.utils.sheet_to_csv(ws)], { type: 'text/csv' }), 'employee-import-template.csv');
  }
  async onFile(ev: Event) {
    const file = (ev.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.busy.set(true);
    this.results.set([]);
    this.progress.set(0);
    try {
      const wb = XLSX.read(await file.arrayBuffer(), { type: 'array', cellDates: false });
      const rows = XLSX.utils.sheet_to_json<Record<string, any>>(wb.Sheets[wb.SheetNames[0]], {
        defval: '',
        raw: false,
      });
      const org = await this.dir.org();
      const by = (m: Record<string, string>, name: string) =>
        Object.entries(m).find(([, v]) => v.toLowerCase() === String(name).trim().toLowerCase())?.[0];
      const res: Result[] = [];
      for (let i = 0; i < rows.length; i++) {
        const r = rows[i];
        const name = `${r['firstName']} ${r['lastName']}`.trim();
        try {
          const departmentId = by(org.departments, r['department']),
            designationId = by(org.designations, r['designation']),
            locationId = by(org.locations, r['location']);
          if (!departmentId || !designationId || !locationId)
            throw new Error('Unknown department / designation / location name');
          await this.api.post('/api/v1/employees', {
            firstName: r['firstName'],
            lastName: r['lastName'],
            workEmail: r['workEmail'],
            dateOfBirth: r['dateOfBirth'] || null,
            gender: String(r['gender'] || '').toUpperCase() || null,
            employmentType: String(r['employmentType'] || 'FULL_TIME').toUpperCase(),
            joiningDate: r['joiningDate'] || today(),
            departmentId,
            designationId,
            locationId,
          });
          res.push({ row: i + 2, name, ok: true, message: 'Employee created' });
        } catch (e: any) {
          res.push({
            row: i + 2,
            name,
            ok: false,
            message: e.fieldErrors ? Object.values(e.fieldErrors).join(', ') : e.message,
          });
        }
        this.progress.set(Math.round(((i + 1) / rows.length) * 100));
      }
      this.results.set(res);
      await this.log('IMPORT', res.filter((r) => r.ok).length, file.name);
      this.dir.map(true);
    } catch (e: any) {
      this.host.toast('error', e.message);
    } finally {
      this.busy.set(false);
      (ev.target as HTMLInputElement).value = '';
    }
  }
  private log(direction: string, rows: number, note: string) {
    return this.api
      .post('/api/v1/config/data-jobs', {
        title: `${direction} employees ${today()}`,
        category: direction,
        data: { entity: 'employees', rows, notes: note },
      })
      .catch(() => undefined);
  }
}
