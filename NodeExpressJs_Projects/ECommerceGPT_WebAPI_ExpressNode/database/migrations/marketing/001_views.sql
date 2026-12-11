CREATE OR REPLACE VIEW v_coupon_stats AS
SELECT c.id AS coupon_id, c.code, c.type, c.value, c.is_active, c.used_count,
       COUNT(u.id) AS usages, COALESCE(SUM(CASE WHEN u.status = 'used' THEN u.discount_amount END), 0) AS discount_given, COUNT(DISTINCT u.user_id) AS distinct_users
FROM coupons c LEFT JOIN coupon_usages u ON u.coupon_id = c.id GROUP BY c.id, c.code, c.type, c.value, c.is_active, c.used_count
