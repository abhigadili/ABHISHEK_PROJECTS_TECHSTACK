CREATE OR REPLACE VIEW v_product_rating_summary AS
SELECT product_id, COUNT(*) AS review_count, ROUND(AVG(rating), 2) AS average_rating, SUM(is_verified_purchase) AS verified_reviews
FROM reviews WHERE status = 'approved' AND deleted_at IS NULL GROUP BY product_id
