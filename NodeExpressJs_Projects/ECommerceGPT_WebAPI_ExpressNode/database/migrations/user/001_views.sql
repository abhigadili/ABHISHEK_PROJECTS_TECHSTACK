CREATE OR REPLACE VIEW v_users_with_roles AS
SELECT u.id, u.email, u.first_name, u.last_name, u.status, u.created_at, GROUP_CONCAT(r.name ORDER BY r.name SEPARATOR ',') AS role_names
FROM users u LEFT JOIN user_roles ur ON ur.user_id = u.id LEFT JOIN roles r ON r.id = ur.role_id WHERE u.deleted_at IS NULL GROUP BY u.id, u.email, u.first_name, u.last_name, u.status, u.created_at
