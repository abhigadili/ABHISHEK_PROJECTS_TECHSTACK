import { Migration, outboxMigration } from '@ecomjs/common';
export const migrations: Migration[] = [
  outboxMigration,
  {
    id: '001_customer_schema',
    up: async (db) => {
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_profiles (id CHAR(36) PRIMARY KEY, user_id CHAR(36) NOT NULL, user_name VARCHAR(60) NOT NULL, email VARCHAR(190) NOT NULL, first_name VARCHAR(80) NULL, last_name VARCHAR(80) NULL,
        phone VARCHAR(30) NULL, date_of_birth DATE NULL, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NULL, UNIQUE KEY ux_prof_user (user_id)) ENGINE=InnoDB`);
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_addresses (id CHAR(36) PRIMARY KEY, profile_id CHAR(36) NOT NULL, label VARCHAR(40) NULL, full_name VARCHAR(120) NOT NULL, line1 VARCHAR(200) NOT NULL, line2 VARCHAR(200) NULL,
        city VARCHAR(80) NOT NULL, state VARCHAR(80) NOT NULL, postal_code VARCHAR(20) NOT NULL, country VARCHAR(60) NOT NULL DEFAULT 'India', phone VARCHAR(30) NULL, is_default TINYINT(1) NOT NULL DEFAULT 0,
        is_deleted TINYINT(1) NOT NULL DEFAULT 0, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NULL, INDEX ix_addr_profile (profile_id),
        CONSTRAINT fk_addr_profile FOREIGN KEY (profile_id) REFERENCES ecomjs_profiles(id) ON DELETE CASCADE) ENGINE=InnoDB`);
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_wishlist (profile_id CHAR(36) NOT NULL, product_id CHAR(36) NOT NULL, product_name VARCHAR(200) NOT NULL, price_at_add DECIMAL(12,2) NOT NULL,
        added_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), PRIMARY KEY (profile_id, product_id), CONSTRAINT fk_wl_profile FOREIGN KEY (profile_id) REFERENCES ecomjs_profiles(id) ON DELETE CASCADE) ENGINE=InnoDB`);
    },
  },
];
