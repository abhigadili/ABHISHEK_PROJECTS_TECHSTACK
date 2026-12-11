-- Full-text search over product name / short description (used by GET /search and autocomplete fallback)
ALTER TABLE products ADD FULLTEXT INDEX ft_products_search (name, short_description)
-- @@
CREATE OR REPLACE VIEW v_product_listing AS
SELECT p.id, p.name, p.slug, p.sku, p.base_price, p.compare_at_price, p.status, p.is_featured, p.rating_avg, p.rating_count, p.sales_count,
       c.id AS category_id, c.name AS category_name, c.slug AS category_slug, b.id AS brand_id, b.name AS brand_name
FROM products p JOIN categories c ON c.id = p.category_id LEFT JOIN brands b ON b.id = p.brand_id
WHERE p.deleted_at IS NULL
-- @@
CREATE OR REPLACE VIEW v_category_product_counts AS
SELECT c.id AS category_id, c.name, c.slug, c.parent_id, COUNT(p.id) AS product_count
FROM categories c LEFT JOIN products p ON p.category_id = c.id AND p.deleted_at IS NULL AND p.status = 'active'
GROUP BY c.id, c.name, c.slug, c.parent_id
