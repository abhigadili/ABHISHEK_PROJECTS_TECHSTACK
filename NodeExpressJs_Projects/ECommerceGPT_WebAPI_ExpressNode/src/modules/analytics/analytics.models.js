/** ecommerce_gpt_analytics_db: daily_sales, product_metrics, customer_metrics (read models fed by Kafka consumers and the nightly roll-up job) */
import { T, S, req, opt, money, define } from "../../config/modelHelpers.js";
export function initAnalyticsModels(sq) {
  const DailySale = define(sq, "DailySale", "daily_sales", {
    day: req(T.DATEONLY, { unique: true }),
    ordersCount: req(T.INTEGER, { defaultValue: 0 }),
    itemsSold: req(T.INTEGER, { defaultValue: 0 }),
    grossRevenue: money(14),
    discountTotal: money(14),
    taxTotal: money(14),
    shippingTotal: money(14),
    cancelledOrders: req(T.INTEGER, { defaultValue: 0 }),
    refundsTotal: money(14),
    deliveredOrders: req(T.INTEGER, { defaultValue: 0 }),
    newCustomers: req(T.INTEGER, { defaultValue: 0 }),
  });
  const ProductMetric = define(sq, "ProductMetric", "product_metrics", {
    productId: req(T.INTEGER, { unique: true }),
    name: opt(S(220)),
    views: req(T.INTEGER, { defaultValue: 0 }),
    addToCart: req(T.INTEGER, { defaultValue: 0 }),
    purchases: req(T.INTEGER, { defaultValue: 0 }),
    unitsSold: req(T.INTEGER, { defaultValue: 0 }),
    revenue: money(14),
    returnsCount: req(T.INTEGER, { defaultValue: 0 }),
    lastSoldAt: opt(T.DATE),
  });
  const CustomerMetric = define(sq, "CustomerMetric", "customer_metrics", {
    userId: req(T.INTEGER, { unique: true }),
    email: opt(S(190)),
    ordersCount: req(T.INTEGER, { defaultValue: 0 }),
    totalSpent: money(14),
    returnsCount: req(T.INTEGER, { defaultValue: 0 }),
    firstOrderAt: opt(T.DATE),
    lastOrderAt: opt(T.DATE),
  });
  return { DailySale, ProductMetric, CustomerMetric };
}
