#!/usr/bin/env bash
# Shared helpers: project root, .env loading, service table (name:port:module-dir).
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [ -f "$ROOT/.env" ]; then set -a; . "$ROOT/.env"; set +a; fi
RUN_DIR="$ROOT/.run"; LOG_DIR="$ROOT/logs"; mkdir -p "$RUN_DIR" "$LOG_DIR"
# Start order: identity + reference data first, then the services that call them.
SERVICES=(
  "hr-auth-service:29101:auth-service"
  "hr-organization-service:29103:organization-service"
  "hr-holiday-service:29106:holiday-service"
  "hr-employee-service:29102:employee-service"
  "hr-leave-service:29104:leave-service"
  "hr-attendance-service:29105:attendance-service"
  "hr-project-service:29110:project-service"
  "hr-timesheet-service:29111:timesheet-service"
  "hr-payroll-service:29107:payroll-service"
  "hr-tax-service:29108:tax-service"
  "hr-performance-service:29109:performance-service"
  "hr-exit-service:29112:exit-service"
  "hr-document-service:29113:document-service"
  "hr-notification-service:29114:notification-service"
  "hr-reporting-service:29115:reporting-service"
  "hr-admin-service:29120:admin-service"
  "hr-helpdesk-service:29119:helpdesk-service"
  "hr-engagement-service:29118:engagement-service"
  "hr-finance-service:29117:finance-service"
  "hr-recruitment-service:29116:recruitment-service"
)
DATABASES=(chr_auth_db chr_employee_db chr_organization_db chr_leave_db chr_attendance_db chr_holiday_db chr_payroll_db chr_tax_db chr_performance_db chr_project_db chr_timesheet_db chr_exit_db chr_document_db chr_notification_db chr_reporting_db chr_recruitment_db chr_finance_db chr_engagement_db chr_helpdesk_db chr_admin_db)
