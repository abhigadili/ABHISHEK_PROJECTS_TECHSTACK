import { Injectable, inject } from '@angular/core';
import type { OrgRef, PageOf } from '@hrp/api-contract';
import { Api } from './api';

export interface DirEntry {
  id: string;
  employeeCode: string;
  fullName: string;
  workEmail: string;
  departmentId?: string;
  designationId?: string;
  locationId?: string;
  status: string;
}
export interface OrgRefs {
  departments: Record<string, string>;
  designations: Record<string, string>;
  locations: Record<string, string>;
  businessUnits: Record<string, string>;
  departmentList: OrgRef[];
  designationList: OrgRef[];
  locationList: OrgRef[];
}

/** Cached employee directory + organisation reference data (names for ids). */
@Injectable({ providedIn: 'root' })
export class Directory {
  private api = inject(Api);
  private mapP?: Promise<Record<string, DirEntry>>;
  private orgP?: Promise<OrgRefs>;
  map(force = false): Promise<Record<string, DirEntry>> {
    if (force || !this.mapP) {
      this.mapP = this.api
        .get<PageOf<DirEntry>>('/api/v1/employees/directory', { size: 200, sort: 'firstName,asc' })
        .then((p) => Object.fromEntries(p.content.map((e) => [e.id, e])));
      this.mapP.catch(() => (this.mapP = undefined));
    }
    return this.mapP;
  }
  search = (q: string, size = 20) => this.api.get<PageOf<DirEntry>>('/api/v1/employees/directory', { q, size });
  async name(id?: string | null): Promise<string> {
    if (!id) return '';
    const known = (await this.map())[id]?.fullName;
    if (known) return known;
    try {
      const r = await this.api.post<{ id: string; fullName: string }[]>('/api/v1/employees/lookup', { ids: [id] });
      return r?.[0]?.fullName ?? id;
    } catch {
      return id;
    }
  }
  grouped = () =>
    this.api.get<{ total: number; byInitial: Record<string, DirEntry[]> }>('/api/v1/employees/directory/grouped');
  org(): Promise<OrgRefs> {
    if (!this.orgP) {
      const m = (p: PageOf<OrgRef>) =>
        Object.fromEntries(p.content.map((x) => [x.id, x.name || x.title || x.code || x.id]));
      this.orgP = Promise.all([
        this.api.get<PageOf<OrgRef>>('/api/v1/organization/departments', { size: 200 }),
        this.api.get<PageOf<OrgRef>>('/api/v1/organization/designations', { size: 200 }),
        this.api.get<PageOf<OrgRef>>('/api/v1/organization/locations', { size: 200 }),
        this.api.get<PageOf<OrgRef>>('/api/v1/organization/business-units', { size: 200 }),
      ]).then(([d, g, l, b]) => ({
        departments: m(d),
        designations: m(g),
        locations: m(l),
        businessUnits: m(b),
        departmentList: d.content,
        designationList: g.content,
        locationList: l.content,
      }));
      this.orgP.catch(() => (this.orgP = undefined));
    }
    return this.orgP;
  }
}
