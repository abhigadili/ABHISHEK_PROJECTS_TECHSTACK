/** Hand-written DTOs of the typed (non-generic) backend endpoints used by the micro-frontends. Source of truth: backend controllers. */
export interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  fullName: string;
  workEmail: string;
  dateOfBirth?: string;
  gender?: string;
  maritalStatus?: string;
  nationality?: string;
  bloodGroup?: string;
  joiningDate: string;
  confirmationDate?: string;
  employmentType?: string;
  status: string;
  departmentId?: string;
  designationId?: string;
  locationId?: string;
  managerId?: string;
  jobGradeId?: string;
  noticePeriodDays?: number;
  exitDate?: string;
  panMasked?: string;
  contact?: { phone?: string; alternatePhone?: string; personalEmail?: string };
}
export interface PageOf<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}
export interface OrgRef {
  id: string;
  code?: string;
  name?: string;
  title?: string;
}
export interface UserAccount {
  id: string;
  username: string;
  email: string;
  employeeId?: string;
  status: string;
  roles: string[];
  permissions: string[];
  mustChangePassword: boolean;
  lastLoginAt?: string;
  lockedUntil?: string;
  createdAt: string;
}
export interface RoleInfo {
  id: string;
  name: string;
  description?: string;
  permissions?: string[];
}
export interface Notification {
  id: string;
  title?: string;
  message?: string;
  type?: string;
  read: boolean;
  createdAt: string;
  entityType?: string;
  entityId?: string;
}
