CREATE OR REPLACE VIEW v_order_summary AS
SELECT o.id, o.order_number, o.user_id, o.seller_id, o.status, o.total, o.placed_at, COUNT(i.id) AS line_count, COALESCE(SUM(i.quantity), 0) AS unit_count
FROM orders o LEFT JOIN order_items i ON i.order_id = o.id GROUP BY o.id, o.order_number, o.user_id, o.seller_id, o.status, o.total, o.placed_at
-- @@
CREATE OR REPLACE VIEW v_seller_sales AS
SELECT o.seller_id, COUNT(DISTINCT o.id) AS orders_count, COALESCE(SUM(o.total), 0) AS revenue, COALESCE(SUM(o.tax_total), 0) AS tax_total
FROM orders o WHERE o.status NOT IN ('cancelled', 'pending', 'payment_failed') GROUP BY o.seller_id
