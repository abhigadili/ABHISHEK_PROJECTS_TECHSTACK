DROP PROCEDURE IF EXISTS sp_order_status_counts
-- @@
CREATE PROCEDURE sp_order_status_counts(IN p_seller_id INT)
BEGIN
  -- Orders per status (optionally for one seller): feeds the admin / seller dashboards.
  SELECT status, COUNT(*) AS orders, COALESCE(SUM(total), 0) AS amount FROM orders WHERE (p_seller_id IS NULL OR seller_id = p_seller_id) GROUP BY status ORDER BY orders DESC;
END
