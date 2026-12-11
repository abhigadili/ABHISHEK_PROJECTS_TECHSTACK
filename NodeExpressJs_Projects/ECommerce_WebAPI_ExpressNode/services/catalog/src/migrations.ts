import { Migration, outboxMigration } from '@ecomjs/common';

export const migrations: Migration[] = [
  outboxMigration,
  {
    id: '001_catalog_schema',
    up: async (db) => {
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_categories (id CHAR(36) PRIMARY KEY, name VARCHAR(120) NOT NULL, slug VARCHAR(140) NOT NULL, description VARCHAR(500) NULL, parent_id CHAR(36) NULL,
        UNIQUE KEY ux_cat_slug (slug)) ENGINE=InnoDB`);
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_brands (id CHAR(36) PRIMARY KEY, name VARCHAR(120) NOT NULL, slug VARCHAR(140) NOT NULL, description VARCHAR(500) NULL, logo_url VARCHAR(400) NULL,
        UNIQUE KEY ux_brand_slug (slug)) ENGINE=InnoDB`);
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_products (
        id CHAR(36) PRIMARY KEY, sku VARCHAR(40) NOT NULL, name VARCHAR(200) NOT NULL, slug VARCHAR(240) NOT NULL, description VARCHAR(2000) NULL, long_description TEXT NULL,
        price DECIMAL(12,2) NOT NULL, compare_at_price DECIMAL(12,2) NULL, image_url VARCHAR(400) NULL, weight_kg DECIMAL(8,3) NULL, length_cm DECIMAL(8,2) NULL, width_cm DECIMAL(8,2) NULL, height_cm DECIMAL(8,2) NULL,
        specs_json TEXT NULL, tags JSON NULL, avg_rating DECIMAL(3,2) NOT NULL DEFAULT 0, rating_count INT NOT NULL DEFAULT 0, is_active TINYINT(1) NOT NULL DEFAULT 1, is_deleted TINYINT(1) NOT NULL DEFAULT 0,
        deleted_at DATETIME NULL, category_id CHAR(36) NOT NULL, brand_id CHAR(36) NOT NULL, stamp CHAR(36) NOT NULL, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NULL,
        UNIQUE KEY ux_prod_sku (sku), INDEX ix_prod_cat (category_id), INDEX ix_prod_brand (brand_id), INDEX ix_prod_price (price), FULLTEXT KEY ft_prod (name, description)) ENGINE=InnoDB`);
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_coupons (id CHAR(36) PRIMARY KEY, code VARCHAR(40) NOT NULL, type VARCHAR(12) NOT NULL, description VARCHAR(300) NULL, min_order_amount DECIMAL(12,2) NOT NULL DEFAULT 0,
        max_uses INT NULL, used_count INT NOT NULL DEFAULT 0, valid_from DATETIME NOT NULL, valid_to DATETIME NOT NULL, is_active TINYINT(1) NOT NULL DEFAULT 1, percent DECIMAL(5,2) NULL, max_discount DECIMAL(12,2) NULL,
        amount DECIMAL(12,2) NULL, tiers VARCHAR(300) NULL, UNIQUE KEY ux_coupon_code (code)) ENGINE=InnoDB`);
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_coupon_redemptions (order_id CHAR(36) PRIMARY KEY, coupon_code VARCHAR(40) NOT NULL, user_id CHAR(36) NOT NULL, discount DECIMAL(12,2) NOT NULL, redeemed_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)) ENGINE=InnoDB`);
    },
  },
];
