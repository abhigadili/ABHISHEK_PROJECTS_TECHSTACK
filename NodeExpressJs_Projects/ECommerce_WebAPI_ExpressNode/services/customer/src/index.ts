import { z } from 'zod';
import { Evt, Topics } from '@ecomjs/contracts';
import { ApiRouter, clampPage, conflict, Db, ServiceClient, forbidden, handleOnce, isStaff, notFound, paged, requireUser, runService, startKafkaConsumer, uuid } from '@ecomjs/common';
import type { Logger } from 'pino';
import { migrations } from './migrations';

const addr = (a: any) => ({ id: a.id, customerProfileId: a.profile_id, label: a.label, fullName: a.full_name, line1: a.line1, line2: a.line2, city: a.city, state: a.state, postalCode: a.postal_code, country: a.country, phone: a.phone, isDefault: !!a.is_default, createdAt: a.created_at, updatedAt: a.updated_at });
const addressBody = z.object({ label: z.string().max(40).optional().nullable(), fullName: z.string().trim().min(2).max(120), line1: z.string().trim().min(2).max(200), line2: z.string().max(200).optional().nullable(), city: z.string().trim().min(2).max(80), state: z.string().trim().min(2).max(80), postalCode: z.string().trim().min(3).max(20), country: z.string().max(60).optional(), phone: z.string().max(30).optional().nullable(), isDefault: z.boolean().optional() });

function routers(db: Db, log: Logger) {
  const r = new ApiRouter('Customers'); const catalog = new ServiceClient('catalog', log, { clientId: 'svc-customer' });
  const dto = async (p: any) => ({ id: p.id, userId: p.user_id, userName: p.user_name, email: p.email, firstName: p.first_name, lastName: p.last_name, phone: p.phone, dateOfBirth: p.date_of_birth ? new Date(p.date_of_birth).toISOString().slice(0, 10) : null, addresses: (await db('ecomjs_addresses').where({ profile_id: p.id, is_deleted: 0 }).orderBy([{ column: 'is_default', order: 'desc' }, 'created_at'])).map(addr) });
  const mine = async (userId: string) => (await db('ecomjs_profiles').where({ user_id: userId }).first()) as any;
  const mineOrFail = async (userId: string) => { const p = await mine(userId); if (!p) throw notFound('Your customer profile is still being created. Try again in a moment.'); return p; };

  r.get('/customers', { auth: 'Staff', summary: 'List customer profiles', query: z.object({ page: z.coerce.number().optional(), pageSize: z.coerce.number().optional(), q: z.string().optional() }) }, async (req) => {
    const { page, pageSize } = clampPage(req.q.page, req.q.pageSize);
    const qb = db('ecomjs_profiles').modify((b) => { if (req.q.q) b.where((w) => ['user_name', 'email', 'first_name', 'last_name'].forEach((c, i) => (i ? w.orWhere(c, 'like', `%${req.q.q}%`) : w.where(c, 'like', `%${req.q.q}%`)))); }).orderBy('created_at', 'desc');
    const res = await paged(qb, page, pageSize); return { ...res, items: await Promise.all(res.items.map(dto)) };
  });
  r.get('/customers/me', { auth: 'user', summary: 'My profile' }, async (req) => dto(await mineOrFail(requireUser(req).id)));
  r.put('/customers/me', { auth: 'user', summary: 'Update my profile', body: z.object({ firstName: z.string().trim().min(1).max(80), lastName: z.string().trim().min(1).max(80), phone: z.string().max(30).optional().nullable(), dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}/).optional().nullable() }) }, async (req) => {
    const p = await mineOrFail(requireUser(req).id);
    await db('ecomjs_profiles').where({ id: p.id }).update({ first_name: req.body.firstName, last_name: req.body.lastName, phone: req.body.phone ?? null, date_of_birth: req.body.dateOfBirth ? req.body.dateOfBirth.slice(0, 10) : null, updated_at: new Date() });
    return dto(await mine(p.user_id));
  });
  // ---- addresses
  r.get('/customers/me/addresses', { auth: 'user', summary: 'My addresses' }, async (req) => { const p = await mine(requireUser(req).id); return p ? (await dto(p)).addresses : []; });
  r.post('/customers/me/addresses', { auth: 'user', summary: 'Add an address', body: addressBody }, async (req, res) => {
    const p = await mineOrFail(requireUser(req).id); const id = uuid(); const first = !(await db('ecomjs_addresses').where({ profile_id: p.id, is_deleted: 0 }).first()); const b = req.body;
    await db.transaction(async (trx) => {
      if (b.isDefault) await trx('ecomjs_addresses').where({ profile_id: p.id }).update({ is_default: 0 });
      await trx('ecomjs_addresses').insert({ id, profile_id: p.id, label: b.label ?? null, full_name: b.fullName, line1: b.line1, line2: b.line2 ?? null, city: b.city, state: b.state, postal_code: b.postalCode, country: b.country ?? 'India', phone: b.phone ?? null, is_default: b.isDefault || first ? 1 : 0 });
    });
    res.status(201); return addr(await db('ecomjs_addresses').where({ id }).first());
  });
  r.put('/customers/me/addresses/:id', { auth: 'user', summary: 'Update an address', body: addressBody }, async (req) => {
    const p = await mineOrFail(requireUser(req).id); const a = await db('ecomjs_addresses').where({ id: req.params.id, profile_id: p.id, is_deleted: 0 }).first(); if (!a) throw notFound('Address not found.'); const b = req.body;
    await db.transaction(async (trx) => {
      if (b.isDefault) await trx('ecomjs_addresses').where({ profile_id: p.id }).update({ is_default: 0 });
      await trx('ecomjs_addresses').where({ id: a.id }).update({ label: b.label ?? null, full_name: b.fullName, line1: b.line1, line2: b.line2 ?? null, city: b.city, state: b.state, postal_code: b.postalCode, country: b.country ?? a.country, phone: b.phone ?? null, ...(b.isDefault !== undefined ? { is_default: b.isDefault ? 1 : 0 } : {}), updated_at: new Date() });
    });
    return addr(await db('ecomjs_addresses').where({ id: a.id }).first());
  });
  r.delete('/customers/me/addresses/:id', { auth: 'user', summary: 'Delete an address (soft)' }, async (req, res) => {
    const p = await mineOrFail(requireUser(req).id); const n = await db('ecomjs_addresses').where({ id: req.params.id, profile_id: p.id, is_deleted: 0 }).update({ is_deleted: 1, is_default: 0 }); if (!n) throw notFound('Address not found.'); res.status(204).end();
  });
  // ---- wishlist
  r.get('/customers/me/wishlist', { auth: 'user', summary: 'My wishlist (empty until the profile exists)' }, async (req) => {
    const p = await mine(requireUser(req).id); if (!p) return [];
    return (await db('ecomjs_wishlist').where({ profile_id: p.id }).orderBy('added_at', 'desc')).map((w: any) => ({ productId: w.product_id, productName: w.product_name, priceAtAdd: Number(w.price_at_add), addedAt: w.added_at }));
  });
  r.post('/customers/me/wishlist', { auth: 'user', summary: 'Add a product to the wishlist', body: z.object({ productId: z.string().uuid() }) }, async (req, res) => {
    const p = await mineOrFail(requireUser(req).id);
    if (await db('ecomjs_wishlist').where({ profile_id: p.id, product_id: req.body.productId }).first()) throw conflict('Product is already in the wishlist.');
    const prod = await catalog.ok<any>('GET', `/api/v1/products/${req.body.productId}`);
    await db('ecomjs_wishlist').insert({ profile_id: p.id, product_id: prod.id, product_name: prod.name, price_at_add: prod.price }); res.status(201);
    return { productId: prod.id, productName: prod.name, priceAtAdd: prod.price };
  });
  r.delete('/customers/me/wishlist/:productId', { auth: 'user', summary: 'Remove from wishlist' }, async (req, res) => {
    const p = await mineOrFail(requireUser(req).id); await db('ecomjs_wishlist').where({ profile_id: p.id, product_id: req.params.productId }).delete(); res.status(204).end();
  });
  r.get('/customers/:id', { auth: 'user', summary: 'A profile by id (owner or staff)' }, async (req) => {
    const p: any = await db('ecomjs_profiles').where({ id: req.params.id }).first(); if (!p) throw notFound('Customer not found.');
    if (p.user_id !== requireUser(req).id && !isStaff(req.user)) throw forbidden(); return dto(p);
  });
  return [r];
}

runService({
  name: 'customer', migrations, routers: (c) => routers(c.db, c.log),
  setup: async (c) => {
    const consumer = await startKafkaConsumer({
      source: 'customer', groupId: 'customer-service', topics: [Topics.User], log: c.log,
      handler: async (env) => {
        if (env.type !== Evt.UserRegistered) return; const u = env.payload;
        await handleOnce(c.db, c.log, env.id, 'customer.user-registered', async (trx) => {
          await trx.raw('INSERT IGNORE INTO ecomjs_profiles (id, user_id, user_name, email, first_name, last_name) VALUES (?,?,?,?,?,?)', [uuid(), u.userId, u.userName, u.email, u.firstName, u.lastName]);
          c.ev.ok('customer', 'profile-create', `profile for ${u.userName}`, { userId: u.userId });
        });
      },
    });
    return [async () => { await consumer.disconnect(); }];
  },
});
