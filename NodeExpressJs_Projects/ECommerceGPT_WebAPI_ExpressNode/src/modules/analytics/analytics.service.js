/** Admin analytics (dashboard). Read side only: daily_sales / product_metrics / customer_metrics are projected from events, other modules are queried through their services. */
import { QueryTypes } from "sequelize";
import { round2 } from "../../utils/money.js";
import { cached } from "../../utils/cache.js";

const iso = (d) => new Date(d).toISOString().slice(0, 10);
export class AnalyticsService {
  constructor({
    models,
    orderService,
    paymentService,
    returnService,
    inventoryService,
    couponService,
    userRepo,
  }) {
    Object.assign(this, {
      m: models.analytics,
      orders: orderService,
      payments: paymentService,
      returns: returnService,
      inventory: inventoryService,
      coupons: couponService,
      userRepo,
    });
    this.sq = this.m.DailySale.sequelize;
  }
  #range({ from, to, days = 30 } = {}) {
    const end = to ? iso(to) : iso(new Date());
    const start = from
      ? iso(from)
      : iso(new Date(Date.now() - (days - 1) * 86400000));
    return { from: start, to: end };
  }
  async sales(q = {}) {
    const { from, to } = this.#range(q);
    const groupBy = q.groupBy ?? "day";
    const rows =
      groupBy === "month"
        ? await this.sq.query(
            "SELECT DATE_FORMAT(day,'%Y-%m') AS period, SUM(orders_count) orders, SUM(items_sold) items, SUM(gross_revenue) gross, SUM(discount_total) discount, SUM(tax_total) tax, SUM(shipping_total) shipping, SUM(cancelled_orders) cancelled, SUM(refunds_total) refunds, SUM(delivered_orders) delivered, SUM(new_customers) newCustomers FROM daily_sales WHERE day BETWEEN :from AND :to GROUP BY period ORDER BY period",
            { replacements: { from, to }, type: QueryTypes.SELECT },
          )
        : await this.sq.query(
            "SELECT DATE_FORMAT(day,'%Y-%m-%d') AS period, orders_count orders, items_sold items, gross_revenue gross, discount_total discount, tax_total tax, shipping_total shipping, cancelled_orders cancelled, refunds_total refunds, delivered_orders delivered, new_customers newCustomers FROM daily_sales WHERE day BETWEEN :from AND :to ORDER BY day",
            { replacements: { from, to }, type: QueryTypes.SELECT },
          );
    const series = rows.map((r) => ({
      period: r.period,
      orders: Number(r.orders),
      items: Number(r.items),
      gross: Number(r.gross),
      discount: Number(r.discount),
      tax: Number(r.tax),
      shipping: Number(r.shipping),
      cancelled: Number(r.cancelled),
      refunds: Number(r.refunds),
      delivered: Number(r.delivered),
      newCustomers: Number(r.newCustomers),
      netRevenue: round2(
        Number(r.gross) - Number(r.discount) - Number(r.refunds),
      ),
    }));
    const sum = (k) => round2(series.reduce((s, r) => s + r[k], 0));
    const orders = sum("orders");
    return {
      from,
      to,
      groupBy,
      totals: {
        orders,
        items: sum("items"),
        gross: sum("gross"),
        discount: sum("discount"),
        tax: sum("tax"),
        shipping: sum("shipping"),
        refunds: sum("refunds"),
        netRevenue: sum("netRevenue"),
        averageOrderValue: orders
          ? round2(
              (sum("gross") - sum("discount") + sum("tax") + sum("shipping")) /
                orders,
            )
          : 0,
      },
      series,
    };
  }
  async revenue(q = {}) {
    const s = await this.sales(q);
    const bySeller = await this.orders.sellerSales();
    return {
      from: s.from,
      to: s.to,
      ...s.totals,
      bySeller: bySeller.map((r) => ({
        sellerId: r.seller_id,
        orders: Number(r.orders_count),
        revenue: Number(r.revenue),
        tax: Number(r.tax_total),
      })),
    };
  }
  async customers() {
    const byRole = await this.userRepo.countByRole();
    const top = await this.m.CustomerMetric.findAll({
      order: [["totalSpent", "DESC"]],
      limit: 10,
    });
    const [{ repeaters }] = await this.sq.query(
      "SELECT COUNT(*) AS repeaters FROM customer_metrics WHERE orders_count > 1",
      { type: QueryTypes.SELECT },
    );
    const [{ total }] = await this.sq.query(
      "SELECT COUNT(*) AS total FROM customer_metrics WHERE orders_count > 0",
      { type: QueryTypes.SELECT },
    );
    const signups = await this.sq.query(
      "SELECT DATE_FORMAT(day,'%Y-%m-%d') AS day, new_customers n FROM daily_sales WHERE day >= :d ORDER BY day",
      {
        replacements: { d: iso(new Date(Date.now() - 29 * 86400000)) },
        type: QueryTypes.SELECT,
      },
    );
    return {
      usersByRole: byRole,
      buyers: Number(total),
      repeatBuyers: Number(repeaters),
      repeatRatePct: Number(total)
        ? round2((Number(repeaters) / Number(total)) * 100)
        : 0,
      topCustomers: top.map((c) => ({
        userId: c.userId,
        email: c.email,
        orders: c.ordersCount,
        totalSpent: Number(c.totalSpent),
        lastOrderAt: c.lastOrderAt,
      })),
      signupsLast30Days: signups.map((r) => ({
        day: r.day,
        count: Number(r.n),
      })),
    };
  }
  async productStats() {
    const top = await this.sq.query("SELECT * FROM v_top_products LIMIT 10", {
      type: QueryTypes.SELECT,
    });
    const viewed = await this.m.ProductMetric.findAll({
      order: [["views", "DESC"]],
      limit: 10,
    });
    return {
      topByRevenue: top.map((r) => ({
        productId: r.product_id,
        name: r.name,
        unitsSold: Number(r.units_sold),
        revenue: Number(r.revenue),
        views: Number(r.views),
        purchases: Number(r.purchases),
        conversionPct: Number(r.conversion_pct),
      })),
      mostViewed: viewed.map((p) => ({
        productId: p.productId,
        name: p.name,
        views: p.views,
        addToCart: p.addToCart,
      })),
    };
  }
  async refunds() {
    return {
      payments: await this.payments.stats(),
      returns: await this.returns.stats(),
    };
  }
  async overview() {
    return cached("analytics", "overview", 30, async () => {
      const [
        sales30,
        today,
        orders,
        inventory,
        coupons,
        customers,
        products,
        refunds,
      ] = await Promise.all([
        this.sales({ days: 30 }),
        this.sales({ days: 1 }),
        this.orders.stats(),
        this.inventory.report(),
        this.coupons.analytics(),
        this.customers(),
        this.productStats(),
        this.refunds(),
      ]);
      return {
        generatedAt: new Date().toISOString(),
        today: today.totals,
        last30Days: sales30.totals,
        orders,
        inventory: {
          unitsOnHand: inventory.unitsOnHand,
          lowStockCount: inventory.lowStockCount,
          outOfStockCount: inventory.outOfStockCount,
        },
        coupons: {
          active: coupons.activeCoupons,
          discountGiven: coupons.totalDiscountGiven,
        },
        customers: {
          buyers: customers.buyers,
          repeatRatePct: customers.repeatRatePct,
        },
        topProducts: products.topByRevenue.slice(0, 5),
        refunds: {
          collected: refunds.payments.collected,
          refunded: refunds.payments.refunded,
          returnsByStatus: refunds.returns.byStatus,
        },
        salesSeries: sales30.series.slice(-14),
      };
    });
  }
  /** Reconciliation job: rewrite the last N days of daily_sales from the order database (fixes projector drift after outages). */
  async reconcile(days = 7) {
    const to = iso(new Date());
    const from = iso(new Date(Date.now() - (days - 1) * 86400000));
    const truth = await this.orders.dailyTotals(from, to);
    let fixed = 0;
    for (const t of truth) {
      const day = iso(t.day);
      const row = await this.m.DailySale.findOne({ where: { day } });
      const vals = {
        ordersCount: Number(t.orders),
        itemsSold: Number(t.items),
        grossRevenue: Number(t.gross),
        discountTotal: Number(t.discount),
        taxTotal: Number(t.tax),
        shippingTotal: Number(t.shipping),
      };
      if (!row) {
        await this.m.DailySale.create({ day, ...vals });
        fixed++;
      } else if (
        Number(row.ordersCount) !== vals.ordersCount ||
        Math.abs(Number(row.grossRevenue) - vals.grossRevenue) > 0.01
      ) {
        await row.update(vals);
        fixed++;
      }
    }
    return { from, to, daysChecked: truth.length, daysCorrected: fixed };
  }
}
