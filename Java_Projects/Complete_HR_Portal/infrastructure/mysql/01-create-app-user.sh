#!/usr/bin/env bash
# Container init: creates the least-privilege runtime user (DML + EXECUTE only, no DDL) on every hr_* database.
set -euo pipefail
HOST="${HR_DB_USER_HOST:-%}"
SQL="CREATE USER IF NOT EXISTS '${MYSQL_APP_USER}'@'${HOST}' IDENTIFIED BY '${MYSQL_APP_PASSWORD}';"
for db in chr_auth_db chr_employee_db chr_organization_db chr_leave_db chr_attendance_db chr_holiday_db chr_payroll_db chr_tax_db chr_performance_db chr_project_db chr_timesheet_db chr_exit_db chr_document_db chr_notification_db chr_reporting_db chr_recruitment_db chr_finance_db chr_engagement_db chr_helpdesk_db chr_admin_db; do
  SQL+=" GRANT SELECT, INSERT, UPDATE, DELETE, EXECUTE ON ${db}.* TO '${MYSQL_APP_USER}'@'${HOST}';"
done
mysql -uroot -p"${MYSQL_ROOT_PASSWORD}" -e "${SQL} FLUSH PRIVILEGES;"
