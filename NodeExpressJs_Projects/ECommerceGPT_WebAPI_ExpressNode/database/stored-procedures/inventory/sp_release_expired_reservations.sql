DROP PROCEDURE IF EXISTS sp_release_expired_reservations
-- @@
CREATE PROCEDURE sp_release_expired_reservations(OUT released INT)
BEGIN
  -- Releases stock held by reservations whose TTL elapsed (called by the reservation-expiry job). One atomic unit of work.
  DECLARE EXIT HANDLER FOR SQLEXCEPTION BEGIN ROLLBACK; RESIGNAL; END;
  START TRANSACTION;
  UPDATE stocks s JOIN (SELECT variant_id, warehouse_id, SUM(quantity) AS qty FROM stock_reservations WHERE status = 'active' AND expires_at < UTC_TIMESTAMP() GROUP BY variant_id, warehouse_id) r
    ON r.variant_id = s.variant_id AND r.warehouse_id = s.warehouse_id
    SET s.reserved = GREATEST(s.reserved - r.qty, 0), s.version = s.version + 1;
  UPDATE stock_reservations SET status = 'expired' WHERE status = 'active' AND expires_at < UTC_TIMESTAMP();
  SET released = ROW_COUNT();
  COMMIT;
END
-- @@
DROP TRIGGER IF EXISTS trg_stocks_guard
-- @@
CREATE TRIGGER trg_stocks_guard BEFORE UPDATE ON stocks FOR EACH ROW
BEGIN
  -- Data-integrity guard: stock can never go negative and cannot reserve more than is on hand.
  IF NEW.on_hand < 0 THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'stock on_hand cannot be negative'; END IF;
  IF NEW.reserved < 0 OR NEW.reserved > NEW.on_hand THEN SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'reserved quantity exceeds stock on hand'; END IF;
END
