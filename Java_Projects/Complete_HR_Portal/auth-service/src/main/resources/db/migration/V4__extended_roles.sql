-- Complete HR Portal: roles required by the extended modules (HR Executive, Recruiter, IT Admin).
-- MANAGER is the "Department Manager" role of the catalogue (kept under its original name so every existing check applies).
UPDATE roles SET description = 'Department Manager (team and department)' WHERE name = 'MANAGER';
INSERT INTO roles (id, name, description, created_at, updated_at, created_by, updated_by) VALUES
  (UUID(), 'HR_EXECUTIVE', 'HR executive (employee records and HR operations)', NOW(6), NOW(6), 'flyway', 'flyway'),
  (UUID(), 'RECRUITER', 'Recruiter (recruitment and onboarding)', NOW(6), NOW(6), 'flyway', 'flyway'),
  (UUID(), 'IT_ADMIN', 'IT administrator (assets and IT support)', NOW(6), NOW(6), 'flyway', 'flyway');
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.code IN ('SELF_SERVICE', 'EMPLOYEE_READ', 'EMPLOYEE_WRITE', 'TEAM_VIEW', 'LEAVE_APPROVE', 'ATTENDANCE_APPROVE', 'TIMESHEET_APPROVE', 'DOCUMENT_VERIFY', 'EXIT_APPROVE', 'PERFORMANCE_REVIEW', 'REPORT_VIEW') WHERE r.name = 'HR_EXECUTIVE';
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.code IN ('SELF_SERVICE', 'EMPLOYEE_READ', 'REPORT_VIEW') WHERE r.name = 'RECRUITER';
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p ON p.code IN ('SELF_SERVICE', 'EMPLOYEE_READ') WHERE r.name = 'IT_ADMIN';
