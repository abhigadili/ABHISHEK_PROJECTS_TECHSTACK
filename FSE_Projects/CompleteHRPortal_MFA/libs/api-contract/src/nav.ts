/** Role-aware navigation of the host. `roles` = any-of (empty = every signed-in user); SUPER_ADMIN always sees everything. */
export interface NavItem {
  id: string;
  label: string; // i18n key `nav.<id>`
  icon: string; // material icon name
  path?: string;
  roles?: string[];
  children?: NavItem[];
}

export const HR = ['HR_ADMIN', 'HR_EXECUTIVE'];
export const MANAGERS = ['MANAGER', 'PROJECT_MANAGER'];

export const NAV: NavItem[] = [
  { id: 'home', label: 'Home', icon: 'dashboard', path: '/ess/dashboard' },
  {
    id: 'mySpace',
    label: 'My Space',
    icon: 'person',
    children: [
      { id: 'profile', label: 'My Profile', icon: 'account_circle', path: '/ess/profile' },
      { id: 'documents', label: 'My Documents', icon: 'folder', path: '/ess/documents' },
      { id: 'directory', label: 'Employee Directory', icon: 'contacts', path: '/ess/directory' },
    ],
  },
  {
    id: 'timeLeave',
    label: 'Time & Leave',
    icon: 'schedule',
    children: [
      { id: 'leave', label: 'Leave', icon: 'beach_access', path: '/tl/leave' },
      { id: 'attendance', label: 'Attendance', icon: 'fingerprint', path: '/tl/attendance' },
      { id: 'timesheets', label: 'Timesheets', icon: 'timer', path: '/tl/timesheets' },
      { id: 'timeRequests', label: 'Time Requests', icon: 'more_time', path: '/tl/requests' },
      { id: 'holidays', label: 'Holidays', icon: 'celebration', path: '/tl/holidays' },
    ],
  },
  {
    id: 'payroll',
    label: 'Payroll',
    icon: 'payments',
    children: [
      { id: 'myPay', label: 'My Pay & Tax', icon: 'receipt_long', path: '/pay/me' },
      {
        id: 'payrollAdmin',
        label: 'Payroll Administration',
        icon: 'account_balance_wallet',
        path: '/pay/admin',
        roles: ['PAYROLL_ADMIN', 'FINANCE_ADMIN'],
      },
    ],
  },
  {
    id: 'talent',
    label: 'Talent',
    icon: 'workspace_premium',
    children: [
      { id: 'performance', label: 'Performance', icon: 'trending_up', path: '/tal/performance' },
      {
        id: 'recruitment',
        label: 'Recruitment (ATS)',
        icon: 'person_search',
        path: '/tal/recruitment',
        roles: [...HR, 'RECRUITER', 'MANAGER'],
      },
      { id: 'onboarding', label: 'Onboarding', icon: 'how_to_reg', path: '/tal/onboarding' },
      { id: 'exit', label: 'Exit & Offboarding', icon: 'logout', path: '/tal/exit' },
    ],
  },
  {
    id: 'workforce',
    label: 'Workforce',
    icon: 'groups',
    children: [
      { id: 'orgChart', label: 'Organization Chart', icon: 'account_tree', path: '/wf/org-chart' },
      { id: 'structure', label: 'Org Structure', icon: 'apartment', path: '/wf/structure', roles: HR },
      {
        id: 'planning',
        label: 'Workforce Planning',
        icon: 'insights',
        path: '/wf/planning',
        roles: [...HR, 'MANAGER', 'FINANCE_ADMIN'],
      },
      { id: 'projects', label: 'Projects', icon: 'work', path: '/wf/projects' },
      {
        id: 'customers',
        label: 'Customers',
        icon: 'business',
        path: '/wf/customers',
        roles: [...HR, 'PROJECT_MANAGER', 'FINANCE_ADMIN', 'MANAGER'],
      },
      {
        id: 'resources',
        label: 'Resources & Bench',
        icon: 'engineering',
        path: '/wf/resources',
        roles: [...HR, 'PROJECT_MANAGER', 'MANAGER'],
      },
    ],
  },
  {
    id: 'peopleServices',
    label: 'People Services',
    icon: 'support',
    children: [
      { id: 'expenses', label: 'Expenses', icon: 'receipt', path: '/ps/expenses' },
      { id: 'benefits', label: 'Benefits & Insurance', icon: 'health_and_safety', path: '/ps/benefits' },
      { id: 'learning', label: 'Learning', icon: 'school', path: '/ps/learning' },
      { id: 'engagement', label: 'Engagement', icon: 'celebration', path: '/ps/engagement' },
      { id: 'helpdesk', label: 'Helpdesk', icon: 'support_agent', path: '/ps/helpdesk' },
      { id: 'assets', label: 'Assets', icon: 'devices', path: '/ps/assets' },
    ],
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: 'insights',
    roles: [...HR, 'MANAGER', 'PROJECT_MANAGER', 'FINANCE_ADMIN', 'PAYROLL_ADMIN', 'RECRUITER'],
    children: [
      { id: 'overview', label: 'HR Analytics', icon: 'query_stats', path: '/an/overview' },
      { id: 'stdReports', label: 'Standard Reports', icon: 'summarize', path: '/an/reports' },
      { id: 'reportBuilder', label: 'Report Builder', icon: 'table_chart', path: '/an/builder' },
    ],
  },
  {
    id: 'admin',
    label: 'Administration',
    icon: 'admin_panel_settings',
    roles: [...HR, 'IT_ADMIN'],
    children: [
      { id: 'people', label: 'People & Access', icon: 'manage_accounts', path: '/adm/people', roles: ['SUPER_ADMIN'] },
      {
        id: 'rolesPerms',
        label: 'Roles & Permissions',
        icon: 'security',
        path: '/adm/roles',
        roles: ['SUPER_ADMIN', 'HR_ADMIN'],
      },
      { id: 'config', label: 'HR Configuration', icon: 'tune', path: '/adm/config', roles: ['HR_ADMIN'] },
      { id: 'audit', label: 'Audit & Activity', icon: 'history', path: '/adm/audit', roles: ['HR_ADMIN'] },
      { id: 'docAdmin', label: 'Document Management', icon: 'folder_shared', path: '/adm/documents', roles: HR },
      {
        id: 'notifAdmin',
        label: 'Notifications',
        icon: 'notifications_active',
        path: '/adm/notifications',
        roles: ['HR_ADMIN'],
      },
      {
        id: 'dataTools',
        label: 'Import / Export',
        icon: 'import_export',
        path: '/adm/data',
        roles: ['HR_ADMIN', 'HR_EXECUTIVE'],
      },
      { id: 'apiExplorer', label: 'API Explorer', icon: 'api', path: '/adm/api', roles: ['SUPER_ADMIN'] },
    ],
  },
];

export function canSee(item: NavItem, hasRole: (...r: string[]) => boolean): boolean {
  if (item.roles && item.roles.length && !hasRole(...item.roles)) return false;
  return true;
}

export function filterNav(items: NavItem[], hasRole: (...r: string[]) => boolean): NavItem[] {
  return items
    .filter((i) => canSee(i, hasRole))
    .map((i) => (i.children ? { ...i, children: filterNav(i.children, hasRole) } : i))
    .filter((i) => !i.children || i.children.length > 0);
}

export const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  HR_ADMIN: 'HR Admin',
  HR_EXECUTIVE: 'HR Executive',
  PAYROLL_ADMIN: 'Payroll Admin',
  FINANCE_ADMIN: 'Finance Admin',
  MANAGER: 'Department Manager',
  PROJECT_MANAGER: 'Project Manager',
  RECRUITER: 'Recruiter',
  EMPLOYEE: 'Employee',
  IT_ADMIN: 'IT Admin',
};

/** Remote name -> mount path prefix. */
export const REMOTES: Record<string, { name: string; base: string }> = {
  ess: { name: 'mfe_self_service', base: '/ess' },
  tl: { name: 'mfe_time_leave', base: '/tl' },
  pay: { name: 'mfe_payroll', base: '/pay' },
  tal: { name: 'mfe_talent', base: '/tal' },
  wf: { name: 'mfe_workforce', base: '/wf' },
  ps: { name: 'mfe_people_services', base: '/ps' },
  an: { name: 'mfe_analytics', base: '/an' },
  adm: { name: 'mfe_admin', base: '/adm' },
};
