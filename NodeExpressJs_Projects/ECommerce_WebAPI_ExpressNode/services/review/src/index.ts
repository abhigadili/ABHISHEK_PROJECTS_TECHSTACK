import { z } from 'zod';
import type { Logger } from 'pino';
import { Evt, Topics } from '@ecomjs/contracts';
import { ApiRouter, Db, Migration, ServiceClient, business, clampPage, conflict, events, forbidden, isStaff, notFound, outboxMigration, paged, requireUser, round2, runService, toKafka, uuid } from '@ecomjs/common';

const migrations: Migration[] = [outboxMigration, {
  id: '001_review_schema',
  up: async (db) => {
    await db.raw(`CREATE TABLE IF NOT EXISTS ecomjs_reviews (id CHAR(36) PRIMARY KEY, product_id CHAR(36) NOT NULL, user_id CHAR(36) NOT NULL, user_name VARCHAR(60) NOT NULL, rating TINYINT NOT NULL, title VARCHAR(150) NULL,
      comment VARCHAR(2000) NULL, is_verified_purchase TINYINT(1) NOT NULL DEFAULT 0, is_hidden TINYINT(1) NOT NULL DEFAULT 0, helpful_count INT NOT NULL DEFAULT 0, created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
      updated_at DATETIME(3) NULL, UNIQUE KEY ux_review_user_product (product_id, user_id), INDEX ix_review_product (product_id, is_hidden), CONSTRAINT ck_rating CHECK (rating BETWEEN 1 AND 5)) ENGINE=InnoDB`);
    await db.raw('CREATE TABLE IF NOT EXISTS ecomjs_review_votes (review_id CHAR(36) NOT NULL, user_id CHAR(36) NOT NULL, PRIMARY KEY (review_id, user_id)) ENGINE=InnoDB');
  },
}];
const dto = (r: any) => ({ id: r.id, productId: r.product_id, userName: r.user_name, rating: r.rating, title: r.title, comment: r.comment, isVerifiedPurchase: !!r.is_verified_purchase, isHidden: !!r.is_hidden, helpfulCount: r.helpful_count, createdAt: r.created_at, updatedAt: r.updated_at });
const body = z.object({ rating: z.number({ invalid_type_error: 'Rating must be 1-5.' }).int().min(1, 'Rating must be 1-5.').max(5, 'Rating must be 1-5.'), title: z.string().trim().max(150).optional().nullable(), comment: z.string().trim().max(2000).optional().nullable() });

function routers(db: Db, log: Logger) {
  const r = new ApiRouter('Reviews'); const ev = events(log); const order = new ServiceClient('order', log, { clientId: 'svc-review' });
  /** Aggregate (Dapper-style raw SQL) + publish ProductRatingChanged through the outbox inside the same transaction. */
  const recompute = async (trx: any, productId: string) => {
    const [[a]] = (await trx.raw('SELECT COUNT(*) AS cnt, COALESCE(AVG(rating),0) AS avg FROM ecomjs_reviews WHERE product_id = ? AND is_hidden = 0', [productId])) as any;
    await toKafka(trx, Topics.Review, productId, Evt.ProductRatingChanged, { productId, average: round2(Number(a.avg)), count: Number(a.cnt) });
  };
  r.get('/reviews/stats', { auth: 'StaffOrService', summary: 'Review statistics for the dashboard' }, async () => {
    const [[a]] = (await db.raw('SELECT COUNT(*) AS total, COALESCE(AVG(rating),0) AS avg, SUM(is_hidden) AS hidden FROM ecomjs_reviews')) as any;
    return { totalReviews: Number(a.total), averageRating: round2(Number(a.avg)), hiddenReviews: Number(a.hidden ?? 0) };
  });
  r.get('/reviews/mine', { auth: 'user', summary: 'My reviews' }, async (req) => (await db('ecomjs_reviews').where({ user_id: requireUser(req).id }).orderBy('created_at', 'desc')).map(dto));
  r.get('/reviews/product/:productId/summary', { auth: 'anonymous', summary: 'Rating summary (raw SQL)' }, async (req) => {
    const [rows] = (await db.raw('SELECT rating, COUNT(*) AS cnt FROM ecomjs_reviews WHERE product_id = ? AND is_hidden = 0 GROUP BY rating', [req.params.productId])) as any;
    const dist: Record<string, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }; let n = 0; let sum = 0; for (const x of rows) { dist[x.rating] = Number(x.cnt); n += Number(x.cnt); sum += x.rating * Number(x.cnt); }
    return { productId: req.params.productId, average: n ? round2(sum / n) : 0, count: n, distribution: dist };
  });
  r.get('/reviews/product/:productId', { auth: 'anonymous', summary: 'Reviews of a product', query: z.object({ page: z.coerce.number().optional(), pageSize: z.coerce.number().optional(), sort: z.enum(['newest', 'helpful', 'highest', 'lowest']).optional() }) }, async (req) => {
    const { page, pageSize } = clampPage(req.q.page, req.q.pageSize);
    const order_: Record<string, [string, string]> = { newest: ['created_at', 'desc'], helpful: ['helpful_count', 'desc'], highest: ['rating', 'desc'], lowest: ['rating', 'asc'] }; const [col, dir] = order_[req.q.sort ?? 'newest'];
    return paged(db('ecomjs_reviews').where({ product_id: req.params.productId, is_hidden: 0 }).orderBy(col, dir as 'asc' | 'desc').orderBy('id'), page, pageSize, dto);
  });
  r.post('/reviews/product/:productId', { auth: 'user', summary: 'Review a product you received (verified purchase)', body }, async (req, res) => {
    const u = requireUser(req); const pid = req.params.productId;
    if (await db('ecomjs_reviews').where({ product_id: pid, user_id: u.id }).first()) throw conflict('You have already reviewed this product.');
    // service-to-service call to the Order service with an OAuth2 client-credentials token
    const v = await order.ok<{ purchased: boolean }>('GET', `/api/v1/internal/orders/verify-purchase?userId=${u.id}&productId=${pid}`, { service: true });
    if (!v.purchased) throw business('Only customers who received this product can review it.');
    const id = uuid();
    await db.transaction(async (trx) => {
      await trx('ecomjs_reviews').insert({ id, product_id: pid, user_id: u.id, user_name: u.userName ?? 'customer', rating: req.body.rating, title: req.body.title ?? null, comment: req.body.comment ?? null, is_verified_purchase: 1 });
      await recompute(trx, pid);
    });
    ev.ok('review', 'create', `review ${id} for product ${pid}`, { productId: pid, rating: req.body.rating }); res.status(201);
    return { id, productId: pid, rating: req.body.rating, title: req.body.title ?? null, comment: req.body.comment ?? null, isVerifiedPurchase: true };
  });
  r.put('/reviews/:id', { auth: 'user', summary: 'Edit my review', body }, async (req) => {
    const rv: any = await db('ecomjs_reviews').where({ id: req.params.id }).first(); if (!rv) throw notFound('Review not found.'); if (rv.user_id !== requireUser(req).id) throw forbidden();
    await db.transaction(async (trx) => { await trx('ecomjs_reviews').where({ id: rv.id }).update({ rating: req.body.rating, title: req.body.title ?? null, comment: req.body.comment ?? null, updated_at: new Date() }); await recompute(trx, rv.product_id); });
    return dto(await db('ecomjs_reviews').where({ id: rv.id }).first());
  });
  r.delete('/reviews/:id', { auth: 'user', summary: 'Delete a review (author or staff)' }, async (req, res) => {
    const rv: any = await db('ecomjs_reviews').where({ id: req.params.id }).first(); if (!rv) throw notFound('Review not found.'); if (rv.user_id !== requireUser(req).id && !isStaff(req.user)) throw forbidden();
    await db.transaction(async (trx) => { await trx('ecomjs_reviews').where({ id: rv.id }).delete(); await recompute(trx, rv.product_id); }); res.status(204).end();
  });
  r.post('/reviews/:id/helpful', { auth: 'user', summary: 'Vote a review helpful (once per user)' }, async (req) => {
    const rv: any = await db('ecomjs_reviews').where({ id: req.params.id }).first(); if (!rv) throw notFound('Review not found.');
    await db.transaction(async (trx) => { const x = await trx.raw('INSERT IGNORE INTO ecomjs_review_votes (review_id, user_id) VALUES (?,?)', [rv.id, requireUser(req).id]); if ((x[0] as any).affectedRows) await trx('ecomjs_reviews').where({ id: rv.id }).increment('helpful_count', 1); });
    return { helpfulCount: (await db('ecomjs_reviews').where({ id: rv.id }).first() as any).helpful_count };
  });
  r.post('/reviews/:id/moderate', { auth: 'Staff', summary: 'Hide / show a review', query: z.object({ hide: z.enum(['true', 'false']) }) }, async (req) => {
    const rv: any = await db('ecomjs_reviews').where({ id: req.params.id }).first(); if (!rv) throw notFound('Review not found.');
    await db.transaction(async (trx) => { await trx('ecomjs_reviews').where({ id: rv.id }).update({ is_hidden: req.q.hide === 'true' ? 1 : 0 }); await recompute(trx, rv.product_id);
      await toKafka(trx, Topics.Audit, rv.id, Evt.AuditRecorded, { service: 'review', action: 'ReviewModerate', entityId: rv.id, userId: req.user!.id, details: `hide=${req.q.hide}` }); });
    return { id: rv.id, isHidden: req.q.hide === 'true' };
  });
  return [r];
}

runService({
  name: 'review', migrations, routers: (c) => routers(c.db, c.log),
  seed: async (c) => {
    // demo reviews (best effort: needs the Catalog service to know product ids)
    if (Number((await c.db('ecomjs_reviews').count({ c: '*' }).first() as any).c) > 0) return;
    try {
      const res = await fetch('http://127.0.0.1:23103/api/v1/products?pageSize=8&sort=name', { signal: AbortSignal.timeout(4000) }); if (!res.ok) return; const items = ((await res.json()) as any).items as any[];
      const people = [['seed-1', 'priya'], ['seed-2', 'rahul'], ['seed-3', 'meera']]; const comments = ['Great quality for the price.', 'Works as described, fast delivery.', 'Good, would buy again.'];
      for (const [i, p] of items.entries()) for (const [j, [uid, name]] of people.entries()) {
        if ((i + j) % 2) continue; const id = uuid();
        await c.db.transaction(async (trx) => { await trx('ecomjs_reviews').insert({ id, product_id: p.id, user_id: uuid(), user_name: name, rating: 3 + ((i + j) % 3), title: 'Nice', comment: comments[j], is_verified_purchase: 1 }); await toKafka(trx, Topics.Review, p.id, Evt.ProductRatingChanged, { productId: p.id, average: 0, count: 0 }); });
        void uid;
      }
      // publish correct aggregates after all inserts
      for (const p of items) { const [[a]] = (await c.db.raw('SELECT COUNT(*) cnt, COALESCE(AVG(rating),0) avg FROM ecomjs_reviews WHERE product_id = ? AND is_hidden = 0', [p.id])) as any; if (Number(a.cnt)) await toKafka(c.db, Topics.Review, p.id, Evt.ProductRatingChanged, { productId: p.id, average: round2(Number(a.avg)), count: Number(a.cnt) }); }
    } catch (e) { c.log.warn({ err: (e as Error).message }, 'demo review seed skipped (catalog not reachable); run scripts/seed.sh later'); }
  },
});
