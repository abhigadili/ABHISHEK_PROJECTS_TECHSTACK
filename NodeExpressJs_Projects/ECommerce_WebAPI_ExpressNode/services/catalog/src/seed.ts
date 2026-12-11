import fs from 'node:fs';
import path from 'node:path';
import { Db, slugify, toKafka, uuid } from '@ecomjs/common';
import { Evt, Topics } from '@ecomjs/contracts';

export async function seed(db: Db) {
  if ((await db('ecomjs_products').count({ c: '*' }).first() as any).c > 0) return;
  const data = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', 'seed', 'seed.json'), 'utf8'));
  const cat = new Map<string, string>(); const brand = new Map<string, string>();
  for (const c of data.categories) { const id = uuid(); cat.set(c.name, id); await db('ecomjs_categories').insert({ id, name: c.name, slug: slugify(c.name), description: c.description }); }
  for (const b of data.brands) { const id = uuid(); brand.set(b.name, id); await db('ecomjs_brands').insert({ id, name: b.name, slug: slugify(b.name), description: b.description, logo_url: null }); }
  const now = Date.now();
  for (const c of data.coupons) await db('ecomjs_coupons').insert({ id: uuid(), code: c.code, type: c.type, description: c.description, min_order_amount: c.minOrderAmount, max_uses: c.maxUses, valid_from: new Date(now - 86_400_000), valid_to: new Date(now + 365 * 86_400_000), percent: c.percent, max_discount: c.maxDiscount, amount: c.amount, tiers: c.tiers });
  const slugs = new Set<string>();
  for (const p of data.products) {
    const id = uuid(); let slug = slugify(p.name); while (slugs.has(slug)) slug += '-x'; slugs.add(slug);
    await db.transaction(async (trx) => {
      await trx('ecomjs_products').insert({ id, sku: p.sku, name: p.name, slug, description: p.description, long_description: p.longDescription, price: p.price, compare_at_price: p.compareAtPrice, weight_kg: p.weightKg, length_cm: p.lengthCm, width_cm: p.widthCm, height_cm: p.heightCm, specs_json: p.specsJson, tags: JSON.stringify(p.tags ?? []), category_id: cat.get(p.categoryName), brand_id: brand.get(p.brandName), stamp: uuid() });
      await toKafka(trx, Topics.Product, id, Evt.ProductCreated, { productId: id, sku: p.sku, name: p.name, initialStock: Math.max(40, Math.min(60, p.stock || 50)), reorderLevel: 5 });
    });
  }
}
