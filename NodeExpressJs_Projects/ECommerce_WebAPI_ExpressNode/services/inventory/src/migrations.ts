import { Migration, outboxMigration } from '@ecomjs/common';
export const migrations: Migration[] = [
  outboxMigration,
  {
    id: '001_inventory_schema',
    up: async (db) => {
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_stock (product_id CHAR(36) PRIMARY KEY, sku VARCHAR(40) NOT NULL, name VARCHAR(200) NOT NULL, on_hand INT NOT NULL DEFAULT 0, reserved INT NOT NULL DEFAULT 0,
        reorder_level INT NOT NULL DEFAULT 5, updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3), UNIQUE KEY ux_stock_sku (sku),
        CONSTRAINT ck_stock_nonneg CHECK (on_hand >= 0 AND reserved >= 0 AND reserved <= on_hand)) ENGINE=InnoDB`);
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_stock_movements (id CHAR(36) PRIMARY KEY, product_id CHAR(36) NOT NULL, type VARCHAR(20) NOT NULL, delta INT NOT NULL, reason VARCHAR(300) NULL,
        order_id CHAR(36) NULL, user_id CHAR(36) NULL, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), INDEX ix_mv_product (product_id, created_at)) ENGINE=InnoDB`);
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_reservations (order_id CHAR(36) NOT NULL, product_id CHAR(36) NOT NULL, quantity INT NOT NULL, status VARCHAR(12) NOT NULL DEFAULT 'Reserved',
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), PRIMARY KEY (order_id, product_id), INDEX ix_res_status (status, created_at)) ENGINE=InnoDB`);
    },
  },
];
