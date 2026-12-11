import { Migration, outboxMigration } from '@ecomjs/common';
export const migrations: Migration[] = [
  outboxMigration,
  {
    id: '001_order_schema',
    up: async (db) => {
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_orders (id CHAR(36) PRIMARY KEY, order_number VARCHAR(30) NOT NULL, user_id CHAR(36) NOT NULL, user_email VARCHAR(190) NULL, status VARCHAR(20) NOT NULL,
        subtotal DECIMAL(12,2) NOT NULL, discount DECIMAL(12,2) NOT NULL DEFAULT 0, shipping_cost DECIMAL(12,2) NOT NULL DEFAULT 0, total DECIMAL(12,2) NOT NULL, coupon_code VARCHAR(40) NULL,
        payment_method VARCHAR(20) NOT NULL, transaction_ref VARCHAR(60) NULL, shipping_method VARCHAR(20) NOT NULL, tracking_number VARCHAR(30) NULL, carrier VARCHAR(40) NULL, failure_reason VARCHAR(400) NULL,
        confirmed_at DATETIME NULL, delivered_at DATETIME NULL, shipping_address JSON NOT NULL, idempotency_key VARCHAR(80) NULL, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NULL,
        UNIQUE KEY ux_order_number (order_number), UNIQUE KEY ux_order_idem (user_id, idempotency_key), INDEX ix_order_user (user_id, created_at), INDEX ix_order_status (status, created_at)) ENGINE=InnoDB`);
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_order_items (id CHAR(36) PRIMARY KEY, order_id CHAR(36) NOT NULL, product_id CHAR(36) NOT NULL, sku VARCHAR(40) NOT NULL, name VARCHAR(200) NOT NULL,
        unit_price DECIMAL(12,2) NOT NULL, quantity INT NOT NULL, returned_quantity INT NOT NULL DEFAULT 0, line_total DECIMAL(12,2) NOT NULL, INDEX ix_oi_order (order_id), INDEX ix_oi_product (product_id),
        CONSTRAINT fk_oi_order FOREIGN KEY (order_id) REFERENCES ecomjs_orders(id) ON DELETE CASCADE) ENGINE=InnoDB`);
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_saga (order_id CHAR(36) PRIMARY KEY, state VARCHAR(30) NOT NULL, history TEXT NULL, payment_token VARCHAR(80) NULL,
        last_updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), deadline_at DATETIME(3) NULL, INDEX ix_saga_deadline (state, deadline_at),
        CONSTRAINT fk_saga_order FOREIGN KEY (order_id) REFERENCES ecomjs_orders(id) ON DELETE CASCADE) ENGINE=InnoDB`);
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_returns (id CHAR(36) PRIMARY KEY, order_id CHAR(36) NOT NULL, order_number VARCHAR(30) NOT NULL, user_id CHAR(36) NOT NULL, user_email VARCHAR(190) NULL,
        status VARCHAR(20) NOT NULL, reason VARCHAR(500) NOT NULL, refund_amount DECIMAL(12,2) NOT NULL, decision_note VARCHAR(500) NULL, is_cancellation TINYINT(1) NOT NULL DEFAULT 0,
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), updated_at DATETIME(3) NULL, INDEX ix_ret_order (order_id), INDEX ix_ret_user (user_id), INDEX ix_ret_status (status)) ENGINE=InnoDB`);
      await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_return_items (id CHAR(36) PRIMARY KEY, return_id CHAR(36) NOT NULL, order_item_id CHAR(36) NOT NULL, product_id CHAR(36) NOT NULL, quantity INT NOT NULL,
        created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3), INDEX ix_ri_return (return_id), CONSTRAINT fk_ri_return FOREIGN KEY (return_id) REFERENCES ecomjs_returns(id) ON DELETE CASCADE) ENGINE=InnoDB`);
    },
  },
];
