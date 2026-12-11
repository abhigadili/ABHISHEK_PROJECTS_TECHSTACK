CREATE OR REPLACE VIEW v_payment_summary AS
SELECT method, status, COUNT(*) AS payments, COALESCE(SUM(amount), 0) AS amount, COALESCE(SUM(refunded_amount), 0) AS refunded FROM payments GROUP BY method, status
