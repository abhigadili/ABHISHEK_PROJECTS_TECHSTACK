import express from 'express';
import path from 'node:path';
import { Evt, Topics } from '@ecomjs/contracts';
import { bumpNs, handleOnce, rootDir, runService, startKafkaConsumer } from '@ecomjs/common';
import { migrations } from './migrations';
import { buildRouters } from './routes';
import { seed } from './seed';

runService({
  name: 'catalog', migrations, seed: (c) => seed(c.db), routers: (c) => buildRouters(c.db, c.log),
  configure: (app) => { app.use('/uploads', express.static(path.join(rootDir, 'uploads'), { maxAge: '1d', fallthrough: true })); },
  setup: async (c) => {
    const consumer = await startKafkaConsumer({
      source: 'catalog', groupId: 'catalog-service', topics: [Topics.Review, Topics.Order], log: c.log,
      handler: async (env) => {
        if (env.type === Evt.ProductRatingChanged) {
          await handleOnce(c.db, c.log, env.id, 'catalog.rating', async (trx) => { await trx('ecomjs_products').where({ id: env.payload.productId }).update({ avg_rating: env.payload.average, rating_count: env.payload.count, stamp: trx.raw('UUID()') }); });
          await bumpNs('catalog');
        } else if (env.type === Evt.OrderConfirmed && env.payload.couponCode) {
          await handleOnce(c.db, c.log, env.id, 'catalog.coupon', async (trx) => {
            const r = await trx.raw('INSERT IGNORE INTO ecomjs_coupon_redemptions (order_id, coupon_code, user_id, discount) VALUES (?,?,?,?)', [env.payload.orderId, env.payload.couponCode, env.payload.userId, env.payload.discount ?? 0]);
            if ((r[0] as any).affectedRows) await trx('ecomjs_coupons').where({ code: env.payload.couponCode }).increment('used_count', 1);
          });
        }
      },
    });
    return [async () => { await consumer.disconnect(); }];
  },
});
