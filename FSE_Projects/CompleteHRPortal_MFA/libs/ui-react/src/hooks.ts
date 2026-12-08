import { useQuery } from '@tanstack/react-query';
import { useHttp } from './host';
import type { PageOf, Employee, OrgRef } from '@hrp/api-contract';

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

/** Employee directory page (also used by pickers). */
export const useDirectory = (q: string, size = 20, page = 0) => {
  const http = useHttp();
  return useQuery({
    queryKey: ['directory', q, size, page],
    queryFn: () => http.get<PageOf<DirEntry>>('/api/v1/employees/directory', { q, size, page }),
    placeholderData: (p) => p,
  });
};

/** id -> employee map for the whole (small) directory; cached once per session. */
export const useEmployeeMap = () => {
  const http = useHttp();
  return useQuery({
    queryKey: ['employee-map'],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const p = await http.get<PageOf<DirEntry>>('/api/v1/employees/directory', { size: 200, sort: 'firstName,asc' });
      return Object.fromEntries(p.content.map((e) => [e.id, e])) as Record<string, DirEntry>;
    },
  });
};

export const useOrgRefs = () => {
  const http = useHttp();
  return useQuery({
    queryKey: ['org-refs'],
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const [d, g, l, b] = await Promise.all([
        http.get<PageOf<OrgRef>>('/api/v1/organization/departments', { size: 200 }),
        http.get<PageOf<OrgRef>>('/api/v1/organization/designations', { size: 200 }),
        http.get<PageOf<OrgRef>>('/api/v1/organization/locations', { size: 200 }),
        http.get<PageOf<OrgRef>>('/api/v1/organization/business-units', { size: 200 }),
      ]);
      const m = (p: PageOf<OrgRef>) =>
        Object.fromEntries(p.content.map((x) => [x.id, x.name || x.title || x.code || x.id]));
      return {
        departments: m(d),
        designations: m(g),
        locations: m(l),
        businessUnits: m(b),
        departmentList: d.content,
        designationList: g.content,
        locationList: l.content,
      };
    },
  });
};

export const useMe = () => {
  const http = useHttp();
  return useQuery({
    queryKey: ['employee-me'],
    queryFn: () => http.get<Employee>('/api/v1/employees/me'),
    retry: false,
  });
};
