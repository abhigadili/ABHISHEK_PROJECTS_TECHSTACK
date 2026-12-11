import fs from 'node:fs';
import path from 'node:path';
import jsonpatch from 'fast-json-patch';
import multer from 'multer';
import { z } from 'zod';
import type { Logger } from 'pino';
import { Evt, Topics } from '@ecomjs/contracts';
import { ApiRouter, bumpNs, business, cacheAside, clampPage, conflict, Db, events, iso, notFound, nsVersion, paged, rootDir, slugify, toKafka, badRequest, uuid } from '@ecomjs/common';
import { CouponRow, evaluateCoupon } from './coupons';

const uploads = path.join(rootDir, 'uploads');
const upload = multer({ storage: multer.diskStorage({ destination: (_q, _f, cb) => { fs.mkdirSync(uploads, { recursive: true }); cb(null, uploads); }, filename: (_q, f, cb) => cb(null, `${uuid()}${path.extname(f.originalname).toLowerCase()}`) }), limits: { fileSize: 2 * 1024 * 1024 }, fileFilter: (_q, f, cb) => cb(null, /^image\/(png|jpe?g|webp|gif)$/.test(f.mimetype)) });

const bool = z.enum(['true', 'false']).transform((v) => v === 'true');
const num = z.coerce.number();
const money = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const listItem = (r: any) => ({ id: r.id, sku: r.sku, name: r.name, slug: r.slug, price: Number(r.price), compareAtPrice: money(r.compare_at_price), imageUrl: r.image_url, averageRating: Number(r.avg_rating), ratingCount: r.rating_count, isActive: !!r.is_active, categoryId: r.category_id, categoryName: r.category_name, brandId: r.brand_id, brandName: r.brand_name });
const detail = (r: any) => ({ ...listItem(r), description: r.description, weightKg: money(r.weight_kg), lengthCm: money(r.length_cm), widthCm: money(r.width_cm), heightCm: money(r.height_cm), specsJson: r.specs_json, longDescription: r.long_description, tags: typeof r.tags === 'string' ? JSON.parse(r.tags) : r.tags ?? [], concurrencyStamp: r.stamp });
const couponDto = (c: any) => ({ id: c.id, code: c.code, type: c.type, description: c.description, minOrderAmount: Number(c.min_order_amount), maxUses: c.max_uses, usedCount: c.used_count, validFrom: iso(c.valid_from), validTo: iso(c.valid_to), isActive: !!c.is_active, percent: money(c.percent), maxDiscount: money(c.max_discount), amount: money(c.amount), tiers: c.tiers });

export function buildRouters(db: Db, log: Logger) {
  const ev = events(log);
  const cats = new ApiRouter('Categories'); const brands = new ApiRouter('Brands'); const products = new ApiRouter('Products'); const coupons = new ApiRouter('Coupons'); const stats = new ApiRouter('CatalogStats');
  const productQuery = () => db('ecomjs_products as p').join('ecomjs_categories as c', 'c.id', 'p.category_id').join('ecomjs_brands as b', 'b.id', 'p.brand_id').select('p.*', 'c.name as category_name', 'b.name as brand_name');
  const getProduct = async (id: string, includeDeleted = false) => { const q = productQuery().where('p.id', id); if (!includeDeleted) q.where('p.is_deleted', 0); return (await q.first()) as any; };
  const invalidate = () => bumpNs('catalog');

  // ------------------------------------------------------------ categories & brands (same CRUD shape)
  const taxonomy = (r: ApiRouter, path: string, table: string, label: string, hasParent: boolean) => {
    const body = z.object({ name: z.string().trim().min(2).max(120), description: z.string().max(500).optional().nullable(), ...(hasParent ? { parentId: z.string().uuid().optional().nullable() } : { logoUrl: z.string().url().max(400).optional().nullable() }) });
    const dto = (x: any) => ({ id: x.id, name: x.name, slug: x.slug, description: x.description, ...(hasParent ? { parentId: x.parent_id } : { logoUrl: x.logo_url }) });
    const cols = (b: any) => ({ name: b.name, slug: slugify(b.name), description: b.description ?? null, ...(hasParent ? { parent_id: b.parentId ?? null } : { logo_url: b.logoUrl ?? null }) });
    r.get(path, { auth: 'anonymous', summary: `List ${label}s` }, async () => cacheAside(`catalog:${table}:${await nsVersion('catalog')}`, 300, async () => (await db(table).orderBy('name')).map(dto)));
    r.post(path, { auth: 'Staff', summary: `Create a ${label}`, body }, async (req, res) => {
      if (await db(table).where({ slug: slugify(req.body.name) }).first()) throw conflict(`A ${label} named '${req.body.name}' already exists.`);
      const id = uuid(); await db(table).insert({ id, ...cols(req.body) }); await invalidate(); res.status(201); return dto(await db(table).where({ id }).first());
    });
    r.put(`${path}/:id`, { auth: 'Staff', summary: `Update a ${label}`, body }, async (req) => {
      if (!(await db(table).where({ id: req.params.id }).first())) throw notFound(`${label} not found.`);
      await db(table).where({ id: req.params.id }).update(cols(req.body)); await invalidate(); return dto(await db(table).where({ id: req.params.id }).first());
    });
    r.delete(`${path}/:id`, { auth: 'AdminOnly', summary: `Delete a ${label}` }, async (req, res) => {
      const col = hasParent ? 'category_id' : 'brand_id';
      if (await db('ecomjs_products').where({ [col]: req.params.id, is_deleted: 0 }).first()) throw conflict(`This ${label} still has products.`);
      if (!(await db(table).where({ id: req.params.id }).delete())) throw notFound(`${label} not found.`); await invalidate(); res.status(204).end();
    });
  };
  taxonomy(cats, '/categories', 'ecomjs_categories', 'category', true); taxonomy(brands, '/brands', 'ecomjs_brands', 'brand', false);

  // ------------------------------------------------------------ products
  const baseFields = {
    name: z.string().trim().min(2).max(200), description: z.string().max(2000).optional().nullable(), price: z.number().positive('Price must be greater than zero.'), compareAtPrice: z.number().positive().optional().nullable(),
    categoryId: z.string().uuid(), brandId: z.string().uuid(), weightKg: z.number().nonnegative().optional().nullable(), lengthCm: z.number().nonnegative().optional().nullable(), widthCm: z.number().nonnegative().optional().nullable(), heightCm: z.number().nonnegative().optional().nullable(),
    specsJson: z.string().max(4000).optional().nullable(), longDescription: z.string().max(20000).optional().nullable(), tags: z.array(z.string().max(40)).max(20).optional(),
  };
  const ensureRefs = async (categoryId: string, brandId: string) => {
    if (!(await db('ecomjs_categories').where({ id: categoryId }).first())) throw business('Category does not exist.');
    if (!(await db('ecomjs_brands').where({ id: brandId }).first())) throw business('Brand does not exist.');
  };
  const uniqueSlug = async (name: string, exceptId?: string) => { const base = slugify(name); let s = base; let i = 1; while (await db('ecomjs_products').where({ slug: s }).modify((b) => { if (exceptId) b.whereNot({ id: exceptId }); }).first()) s = `${base}-${++i}`; return s; };

  products.get('/products', { auth: 'anonymous', summary: 'Search / filter / sort products (cached)', query: z.object({ q: z.string().optional(), categoryId: z.string().optional(), brandId: z.string().optional(), minPrice: num.optional(), maxPrice: num.optional(), minRating: num.optional(), sort: z.string().optional(), desc: bool.optional(), page: num.optional(), pageSize: num.optional() }) }, async (req) => {
    const q = req.q; const { page, pageSize } = clampPage(q.page, q.pageSize);
    return cacheAside(`catalog:list:${await nsVersion('catalog')}:${JSON.stringify([q.q, q.categoryId, q.brandId, q.minPrice, q.maxPrice, q.minRating, q.sort, q.desc, page, pageSize])}`, 60, async () => {
      const sortCol: Record<string, string> = { price: 'p.price', name: 'p.name', rating: 'p.avg_rating', newest: 'p.created_at' };
      const qb = productQuery().where('p.is_deleted', 0).where('p.is_active', 1)
        .modify((b) => {
          if (q.q) { const like = `%${q.q}%`; b.where((w) => w.where('p.name', 'like', like).orWhere('p.sku', 'like', like).orWhere('p.description', 'like', like).orWhereRaw('JSON_SEARCH(LOWER(p.tags), "one", ?) IS NOT NULL', [`%${String(q.q).toLowerCase()}%`])); }
          if (q.categoryId) b.where('p.category_id', q.categoryId); if (q.brandId) b.where('p.brand_id', q.brandId);
          if (q.minPrice !== undefined) b.where('p.price', '>=', q.minPrice); if (q.maxPrice !== undefined) b.where('p.price', '<=', q.maxPrice); if (q.minRating !== undefined) b.where('p.avg_rating', '>=', q.minRating);
        }).orderBy(sortCol[q.sort ?? 'newest'] ?? 'p.created_at', q.desc === undefined ? (q.sort ? 'asc' : 'desc') : q.desc ? 'desc' : 'asc').orderBy('p.id');
      return paged(qb, page, pageSize, listItem);
    });
  });
  products.get('/products/by-sku/:sku', { auth: 'Staff', summary: 'Raw SQL lookup by SKU (includes soft-deleted rows)' }, async (req) => {
    const [rows] = (await db.raw('SELECT id, sku, name, is_deleted AS isDeleted FROM ecomjs_products WHERE sku = ? LIMIT 1', [req.params.sku])) as any;
    if (!rows.length) throw notFound('Product not found.'); const r = rows[0]; return { id: r.id, sku: r.sku, name: r.name, isDeleted: !!r.isDeleted };
  });
  products.post('/products/price-check', { auth: 'anonymous', summary: 'Current price / availability for a list of products', body: z.object({ productIds: z.array(z.string().uuid()).max(100) }) }, async (req) => {
    const rows = req.body.productIds.length ? await db('ecomjs_products').whereIn('id', req.body.productIds).select('id', 'name', 'price', 'compare_at_price', 'is_active', 'is_deleted') : [];
    return rows.map((r: any) => ({ productId: r.id, name: r.name, price: Number(r.price), compareAtPrice: money(r.compare_at_price), isActive: !!r.is_active && !r.is_deleted }));
  });
  products.post('/products/bulk-price', { auth: 'AdminOnly', summary: 'Percentage price change for a category (single UPDATE)', body: z.object({ categoryId: z.string().uuid(), percentChange: z.number().min(-90).max(500) }) }, async (req) => {
    const n = await db('ecomjs_products').where({ category_id: req.body.categoryId, is_deleted: 0 }).update({ price: db.raw('ROUND(price * (1 + ? / 100), 2)', [req.body.percentChange]), stamp: db.raw('UUID()'), updated_at: new Date() });
    await invalidate(); ev.ok('catalog', 'bulk-price', `category ${req.body.categoryId} ${req.body.percentChange}%`, { updated: n }); return { updated: n };
  });
  products.get('/products/:id', { auth: 'anonymous', summary: 'Product detail (ETag / If-None-Match)' }, async (req, res) => {
    const d = await cacheAside(`catalog:p:${await nsVersion('catalog')}:${req.params.id}`, 120, async () => { const r = await getProduct(req.params.id); return r ? detail(r) : null; });
    if (!d) throw notFound('Product not found.');
    const etag = `"${d.concurrencyStamp}"`; res.setHeader('ETag', etag); res.setHeader('Cache-Control', 'no-cache');
    if (req.headers['if-none-match'] === etag) { res.status(304).end(); return undefined; } return d;
  });
  products.post('/products', { auth: 'Staff', summary: 'Create a product (publishes ProductCreated)', body: z.object({ sku: z.string().trim().min(2).max(40), ...baseFields, initialStock: z.number().int().min(0).max(1_000_000).optional(), reorderLevel: z.number().int().min(0).optional() }) }, async (req, res) => {
    const b = req.body; await ensureRefs(b.categoryId, b.brandId);
    if (await db('ecomjs_products').where({ sku: b.sku }).first()) throw conflict(`SKU '${b.sku}' already exists.`);
    const id = uuid();
    await db.transaction(async (trx) => {
      await trx('ecomjs_products').insert({ id, sku: b.sku, name: b.name, slug: await uniqueSlug(b.name), description: b.description ?? null, long_description: b.longDescription ?? null, price: b.price, compare_at_price: b.compareAtPrice ?? null, weight_kg: b.weightKg ?? null, length_cm: b.lengthCm ?? null, width_cm: b.widthCm ?? null, height_cm: b.heightCm ?? null, specs_json: b.specsJson ?? null, tags: JSON.stringify(b.tags ?? []), category_id: b.categoryId, brand_id: b.brandId, stamp: uuid() });
      await toKafka(trx, Topics.Product, id, Evt.ProductCreated, { productId: id, sku: b.sku, name: b.name, initialStock: b.initialStock ?? 0, reorderLevel: b.reorderLevel ?? 5 });
    });
    await invalidate(); ev.ok('catalog', 'product-create', `product ${b.sku} created`, { productId: id });
    res.status(201).location(`/api/v1/products/${id}`); return listItem(await getProduct(id));
  });
  const applyUpdate = async (id: string, v: any) => {
    await ensureRefs(v.categoryId, v.brandId);
    await db('ecomjs_products').where({ id }).update({ name: v.name, slug: await uniqueSlug(v.name, id), description: v.description ?? null, long_description: v.longDescription ?? null, price: v.price, compare_at_price: v.compareAtPrice ?? null, category_id: v.categoryId, brand_id: v.brandId, is_active: v.isActive ? 1 : 0, weight_kg: v.weightKg ?? null, length_cm: v.lengthCm ?? null, width_cm: v.widthCm ?? null, height_cm: v.heightCm ?? null, specs_json: v.specsJson ?? null, tags: JSON.stringify(v.tags ?? []), stamp: uuid(), updated_at: new Date() });
    await invalidate(); return listItem(await getProduct(id));
  };
  products.put('/products/:id', { auth: 'Staff', summary: 'Replace product fields', body: z.object({ ...baseFields, isActive: z.boolean().optional() }) }, async (req) => {
    const cur = await getProduct(req.params.id); if (!cur) throw notFound('Product not found.');
    return applyUpdate(cur.id, { ...detail(cur), ...req.body, isActive: req.body.isActive ?? !!cur.is_active });
  });
  const PATCHABLE = ['name', 'description', 'longDescription', 'price', 'compareAtPrice', 'categoryId', 'brandId', 'isActive', 'weightKg', 'lengthCm', 'widthCm', 'heightCm', 'specsJson', 'tags'];
  products.patch('/products/:id', { auth: 'Staff', summary: 'JSON Patch (RFC 6902) on the editable fields', consumes: 'application/json-patch+json' }, async (req) => {
    const cur = await getProduct(req.params.id); if (!cur) throw notFound('Product not found.');
    if (!Array.isArray(req.body)) throw badRequest('Body must be a JSON Patch array.');
    const doc = detail(cur) as any; const editable: any = Object.fromEntries(PATCHABLE.map((k) => [k, doc[k]]));
    for (const op of req.body as any[]) { const seg = String(op.path || '').split('/')[1]; if (!PATCHABLE.includes(seg)) throw badRequest(`Path ${op.path} is not patchable.`); }
    let next: any; try { next = jsonpatch.applyPatch(editable, req.body as any[], true, false).newDocument; } catch (e) { throw badRequest(`Invalid patch: ${(e as Error).message}`); }
    const parsed = z.object({ ...baseFields, isActive: z.boolean() }).safeParse(next); if (!parsed.success) throw parsed.error;
    return applyUpdate(cur.id, parsed.data);
  });
  products.delete('/products/:id', { auth: 'AdminOnly', summary: 'Soft delete' }, async (req, res) => {
    const n = await db('ecomjs_products').where({ id: req.params.id, is_deleted: 0 }).update({ is_deleted: 1, is_active: 0, deleted_at: new Date(), stamp: uuid() });
    if (!n) throw notFound('Product not found.'); await invalidate(); res.status(204).end();
  });
  products.post('/products/:id/image', { auth: 'Staff', summary: 'Upload a product image (multipart: file)', consumes: 'multipart/form-data', middleware: [upload.single('file')] }, async (req) => {
    const cur = await getProduct(req.params.id); if (!cur) throw notFound('Product not found.');
    const f = (req as any).file as Express.Multer.File | undefined; if (!f) throw badRequest('An image file (png, jpg, webp, gif up to 2 MB) is required in the "file" field.');
    await db('ecomjs_products').where({ id: cur.id }).update({ image_url: `/uploads/${f.filename}`, stamp: uuid() }); await invalidate(); return listItem(await getProduct(cur.id));
  });
  stats.get('/catalog/stats', { auth: 'StaffOrService', summary: 'Catalogue statistics for the admin dashboard' }, async () => {
    const [[t]] = (await db.raw('SELECT COUNT(*) total, SUM(is_active) active FROM ecomjs_products WHERE is_deleted = 0')) as any;
    const [[c]] = (await db.raw('SELECT (SELECT COUNT(*) FROM ecomjs_categories) cats, (SELECT COUNT(*) FROM ecomjs_brands) brands')) as any;
    const top = await db('ecomjs_products').where({ is_deleted: 0 }).where('rating_count', '>', 0).orderBy([{ column: 'avg_rating', order: 'desc' }, { column: 'rating_count', order: 'desc' }]).limit(5).select('id', 'name', 'avg_rating', 'rating_count');
    const per = (await db.raw('SELECT c.name AS category, COUNT(p.id) AS products FROM ecomjs_categories c LEFT JOIN ecomjs_products p ON p.category_id = c.id AND p.is_deleted = 0 GROUP BY c.name ORDER BY products DESC, c.name')) as any;
    return { totalProducts: Number(t.total), activeProducts: Number(t.active ?? 0), categories: Number(c.cats), brands: Number(c.brands), topRated: top.map((p: any) => ({ id: p.id, name: p.name, averageRating: Number(p.avg_rating), ratingCount: p.rating_count })), productsPerCategory: per[0].map((r: any) => ({ category: r.category, products: Number(r.products) })) };
  });

  // ------------------------------------------------------------ coupons
  coupons.get('/coupons/available', { auth: 'anonymous', summary: 'Public list of currently usable coupons' }, async () => {
    const rows = await db('ecomjs_coupons').where({ is_active: 1 }).where('valid_from', '<=', new Date()).where('valid_to', '>=', new Date()).where((w) => w.whereNull('max_uses').orWhereRaw('used_count < max_uses')).orderBy('code');
    return rows.map((c: any) => ({ code: c.code, description: c.description, minOrderAmount: Number(c.min_order_amount) }));
  });
  coupons.get('/coupons', { auth: 'Staff', summary: 'All coupons' }, async () => (await db('ecomjs_coupons').orderBy('code')).map(couponDto));
  coupons.post('/coupons', { auth: 'Staff', summary: 'Create a coupon', body: z.object({ code: z.string().trim().min(3).max(40).transform((s) => s.toUpperCase()), type: z.enum(['percentage', 'percent', 'fixed', 'flat', 'tiered', 'bogo']).transform((t) => (t === 'percent' ? 'percentage' : t === 'flat' ? 'fixed' : t)), description: z.string().max(300).optional().nullable(), minOrderAmount: z.number().min(0).default(0), maxUses: z.number().int().positive().optional().nullable(), validFrom: z.string().datetime({ offset: true }).optional().nullable(), validTo: z.string().datetime({ offset: true }).optional().nullable(), percent: z.number().gt(0).max(100).optional().nullable(), maxDiscount: z.number().positive().optional().nullable(), amount: z.number().positive().optional().nullable(), tiers: z.string().regex(/^(\d+(\.\d+)?:\d+(\.\d+)?)(,\d+(\.\d+)?:\d+(\.\d+)?)*$/, 'Tiers look like 5000:300,20000:2000').optional().nullable() }) }, async (req, res) => {
    const b = req.body;
    if (b.type === 'percentage' && !b.percent) throw badRequest('percent is required for percent coupons.', { percent: ['Required'] });
    if (b.type === 'fixed' && !b.amount) throw badRequest('amount is required for flat coupons.', { amount: ['Required'] });
    if (b.type === 'tiered' && !b.tiers) throw badRequest('tiers are required for tiered coupons.', { tiers: ['Required'] });
    if (await db('ecomjs_coupons').where({ code: b.code }).first()) throw conflict(`Coupon '${b.code}' already exists.`);
    const id = uuid(); await db('ecomjs_coupons').insert({ id, code: b.code, type: b.type, description: b.description ?? null, min_order_amount: b.minOrderAmount, max_uses: b.maxUses ?? null, valid_from: b.validFrom ? new Date(b.validFrom) : new Date(Date.now() - 86_400_000), valid_to: b.validTo ? new Date(b.validTo) : new Date(Date.now() + 365 * 86_400_000), percent: b.percent ?? null, max_discount: b.maxDiscount ?? null, amount: b.amount ?? null, tiers: b.tiers ?? null });
    res.status(201); return couponDto(await db('ecomjs_coupons').where({ id }).first());
  });
  coupons.post('/coupons/:id/active', { auth: 'Staff', summary: 'Activate / deactivate', query: z.object({ active: bool }) }, async (req) => {
    const n = await db('ecomjs_coupons').where({ id: req.params.id }).update({ is_active: req.q.active ? 1 : 0 }); if (!n) throw notFound('Coupon not found.'); return couponDto(await db('ecomjs_coupons').where({ id: req.params.id }).first());
  });
  coupons.delete('/coupons/expired', { auth: 'AdminOnly', summary: 'Delete expired coupons' }, async () => ({ deleted: await db('ecomjs_coupons').where('valid_to', '<', new Date()).delete() }));
  coupons.post('/coupons/validate', { auth: 'user', summary: 'Validate a coupon against a basket', body: z.object({ code: z.string().min(1), subtotal: z.number().min(0), lines: z.array(z.object({ productId: z.string().optional(), unitPrice: z.number().min(0), quantity: z.number().int().positive() })).default([]) }) }, async (req) => {
    const c = (await db('ecomjs_coupons').where({ code: req.body.code.trim().toUpperCase() }).first()) as CouponRow | undefined; return evaluateCoupon(c, req.body.subtotal, req.body.lines);
  });
  return [cats, brands, products, coupons, stats];
}
