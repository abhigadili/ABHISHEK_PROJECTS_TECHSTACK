DROP PROCEDURE IF EXISTS sp_recalculate_rating
-- @@
CREATE PROCEDURE sp_recalculate_rating(IN p_product_id INT)
BEGIN
  -- Rebuilds the aggregate row in `ratings` from approved reviews (count, average, 1..5 distribution).
  DECLARE v_count INT DEFAULT 0; DECLARE v_avg DECIMAL(3,2) DEFAULT 0;
  SELECT COUNT(*), COALESCE(ROUND(AVG(rating), 2), 0) INTO v_count, v_avg FROM reviews WHERE product_id = p_product_id AND status = 'approved' AND deleted_at IS NULL;
  INSERT INTO ratings (product_id, count, average, distribution, created_at, updated_at)
  SELECT p_product_id, v_count, v_avg,
         JSON_OBJECT('1', SUM(rating = 1), '2', SUM(rating = 2), '3', SUM(rating = 3), '4', SUM(rating = 4), '5', SUM(rating = 5)), UTC_TIMESTAMP(), UTC_TIMESTAMP()
  FROM reviews WHERE product_id = p_product_id AND status = 'approved' AND deleted_at IS NULL
  ON DUPLICATE KEY UPDATE count = VALUES(count), average = VALUES(average), distribution = VALUES(distribution), updated_at = UTC_TIMESTAMP();
  SELECT v_count AS count, v_avg AS average;
END
