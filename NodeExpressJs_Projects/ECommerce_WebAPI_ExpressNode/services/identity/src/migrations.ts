import { Migration, outboxMigration } from '@ecomjs/common';

export const migrations: Migration[] = [
  outboxMigration,
  {
    id: '001_identity_schema',
    up: async (db) => {
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_users (
        id CHAR(36) PRIMARY KEY, user_name VARCHAR(60) NOT NULL, email VARCHAR(190) NOT NULL, first_name VARCHAR(80) NULL, last_name VARCHAR(80) NULL,
        password_hash VARCHAR(300) NOT NULL, email_confirmed TINYINT(1) NOT NULL DEFAULT 0, is_active TINYINT(1) NOT NULL DEFAULT 1,
        failed_count INT NOT NULL DEFAULT 0, lockout_end DATETIME NULL, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NULL,
        UNIQUE KEY ux_users_name (user_name), UNIQUE KEY ux_users_email (email)) ENGINE=InnoDB`);
      await db.raw('CREATE TABLE IF NOT EXISTS ecomjs_roles (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(40) NOT NULL UNIQUE) ENGINE=InnoDB');
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_user_roles (user_id CHAR(36) NOT NULL, role_id INT NOT NULL, PRIMARY KEY (user_id, role_id),
        CONSTRAINT fk_ur_user FOREIGN KEY (user_id) REFERENCES ecomjs_users(id) ON DELETE CASCADE, CONSTRAINT fk_ur_role FOREIGN KEY (role_id) REFERENCES ecomjs_roles(id)) ENGINE=InnoDB`);
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_refresh_tokens (id CHAR(36) PRIMARY KEY, user_id CHAR(36) NOT NULL, token_hash CHAR(64) NOT NULL, client_id VARCHAR(80) NULL,
        expires_at DATETIME NOT NULL, revoked_at DATETIME NULL, replaced_by CHAR(36) NULL, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        UNIQUE KEY ux_rt_hash (token_hash), INDEX ix_rt_user (user_id)) ENGINE=InnoDB`);
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_user_tokens (id CHAR(36) PRIMARY KEY, user_id CHAR(36) NOT NULL, purpose VARCHAR(30) NOT NULL, token_hash CHAR(64) NOT NULL,
        expires_at DATETIME NOT NULL, used_at DATETIME NULL, INDEX ix_ut_user (user_id, purpose)) ENGINE=InnoDB`);
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_oauth_clients (client_id VARCHAR(80) PRIMARY KEY, name VARCHAR(120) NOT NULL, secret_hash CHAR(64) NULL, is_public TINYINT(1) NOT NULL DEFAULT 0,
        grant_types JSON NOT NULL, redirect_uris JSON NOT NULL, post_logout_uris JSON NOT NULL, scopes VARCHAR(300) NOT NULL) ENGINE=InnoDB`);
    },
  },
];
