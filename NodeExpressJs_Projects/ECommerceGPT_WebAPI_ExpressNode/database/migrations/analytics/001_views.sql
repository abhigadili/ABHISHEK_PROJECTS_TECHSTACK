CREATE OR REPLACE VIEW v_monthly_sales AS
SELECT DATE_FORMAT(day, '%Y-%m') AS month, SUM(orders_count) AS orders_count, SUM(items_sold) AS items_sold, SUM(gross_revenue) AS gross_revenue, SUM(refunds_total) AS refunds_total
FROM daily_sales GROUP BY DATE_FORMAT(day, '%Y-%m')
-- @@
CREATE OR REPLACE VIEW v_top_products AS
SELECT product_id, name, units_sold, revenue, views, purchases, ROUND(CASE WHEN views > 0 THEN purchases / views * 100 ELSE 0 END, 2) AS conversion_pct FROM product_metrics ORDER BY revenue DESC
