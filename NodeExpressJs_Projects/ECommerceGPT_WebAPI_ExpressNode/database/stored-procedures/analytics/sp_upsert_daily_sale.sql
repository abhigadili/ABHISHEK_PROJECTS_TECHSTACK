DROP PROCEDURE IF EXISTS sp_upsert_daily_sale
-- @@
CREATE PROCEDURE sp_upsert_daily_sale(IN p_day DATE, IN p_orders INT, IN p_items INT, IN p_gross DECIMAL(14,2), IN p_discount DECIMAL(14,2), IN p_tax DECIMAL(14,2), IN p_shipping DECIMAL(14,2),
                                      IN p_cancelled INT, IN p_refunds DECIMAL(14,2), IN p_delivered INT, IN p_new_customers INT)
BEGIN
  -- Atomic increment-or-insert: safe when several consumer instances process events of the same day concurrently.
  INSERT INTO daily_sales (day, orders_count, items_sold, gross_revenue, discount_total, tax_total, shipping_total, cancelled_orders, refunds_total, delivered_orders, new_customers, created_at, updated_at)
  VALUES (p_day, p_orders, p_items, p_gross, p_discount, p_tax, p_shipping, p_cancelled, p_refunds, p_delivered, p_new_customers, UTC_TIMESTAMP(), UTC_TIMESTAMP())
  ON DUPLICATE KEY UPDATE orders_count = orders_count + p_orders, items_sold = items_sold + p_items, gross_revenue = gross_revenue + p_gross, discount_total = discount_total + p_discount,
    tax_total = tax_total + p_tax, shipping_total = shipping_total + p_shipping, cancelled_orders = cancelled_orders + p_cancelled, refunds_total = refunds_total + p_refunds,
    delivered_orders = delivered_orders + p_delivered, new_customers = new_customers + p_new_customers, updated_at = UTC_TIMESTAMP();
END
