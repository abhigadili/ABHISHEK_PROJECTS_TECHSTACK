CREATE OR REPLACE VIEW v_stock_levels AS
SELECT s.id AS stock_id, s.variant_id, s.product_id, s.warehouse_id, w.code AS warehouse_code, w.name AS warehouse_name, s.on_hand, s.reserved, (s.on_hand - s.reserved) AS available, s.reorder_level
FROM stocks s JOIN warehouses w ON w.id = s.warehouse_id
-- @@
CREATE OR REPLACE VIEW v_low_stock AS
SELECT * FROM v_stock_levels WHERE available <= reorder_level
