/**
 * Order management: checkout orchestration, order splitting (one order per seller), lifecycle state machine, cancellation, history, internal interfaces.
 *
 * Checkout is an orchestrated unit of work across modules with COMPENSATION (there is no distributed transaction between the 13 databases):
 *   1 cart snapshot -> 2 price/tax/shipping -> 3 reserve stock -> 4 reserve coupon -> 5 persist order group + orders (DB transaction) -> 6 charge payment
 *   -> success: confirm (commit stock, mark coupon used, create shipments, close cart) | failure: release stock, revert coupon, mark payment_failed
 */
import { Op, QueryTypes } from "sequelize";
import { BaseRepository } from "../../repositories/BaseRepository.js";
import { allocateDiscount } from "../../core/pricingMath.js";
import { round2 } from "../../utils/money.js";
import { businessNumber } from "../../utils/crypto.js";
import {
  AppError,
  BusinessRuleError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
} from "../../errors/AppError.js";
import {
  EVENTS,
  ORDER_STATUS as OS,
  ORDER_TRANSITIONS,
  ROLES,
} from "../../constants/index.js";
import { eventBus } from "../../events/eventBus.js";
import { isStaff, hasRole } from "../../middleware/auth.js";
import { logger } from "../../config/logger.js";
import { withLock } from "../../utils/lock.js";
import { orderDto, groupDto } from "./orders.dto.js";

export class OrderRepository extends BaseRepository {
  constructor(m) {
    super(m.order.Order);
    this.m = m.order;
  }
  detailInclude() {
    return [
      { model: this.m.OrderItem, as: "items" },
      {
        model: this.m.OrderStatusHistory,
        as: "history",
        separate: true,
        order: [["id", "ASC"]],
      },
      { model: this.m.OrderGroup, as: "group" },
      { model: this.m.Invoice, as: "invoice" },
    ];
  }
}

export class OrderService {
  constructor({
    orderRepo,
    models,
    cartService,
    inventoryService,
    couponService,
    paymentService,
    shippingService,
    taxService,
    productService,
    sellerService,
    userService,
    settingsService,
  }) {
    Object.assign(this, {
      orders: orderRepo,
      m: models.order,
      cart: cartService,
      inventory: inventoryService,
      coupons: couponService,
      payments: paymentService,
      shipping: shippingService,
      tax: taxService,
      products: productService,
      sellers: sellerService,
      users: userService,
      settings: settingsService,
    });
    this.sq = this.m.Order.sequelize;
  }

  // ------------------------------------------------------------------ checkout
  async placeOrder(user, input, idempotencyKey) {
    if (idempotencyKey) {
      const prev = await this.m.OrderGroup.findOne({
        where: { userId: user.id, idempotencyKey },
        include: [
          {
            model: this.m.Order,
            as: "orders",
            include: [{ model: this.m.OrderItem, as: "items" }],
          },
        ],
      });
      if (prev) return { ...(await this.#result(prev.id)), replayed: true };
    }
    const address = await this.#resolveAddress(user, input);
    if (input.couponCode) {
      const c = await this.cart.resolve({ user });
      await c.update({ couponCode: input.couponCode.toUpperCase() });
    }
    const { cart, priced } = await this.cart.checkoutSnapshot(user);
    const lines = priced.items.filter(
      (i) => !i.warnings.some((w) => w.code === "unavailable"),
    );
    const couponDiscount = priced.summary.discount;
    const couponCode = priced.summary.coupon?.code ?? null;
    if (input.couponCode && !couponCode)
      throw new BusinessRuleError(
        priced.couponError ?? "The coupon could not be applied",
      );
    const cod = input.paymentMethod === "cod";
    const home = await this.tax.homeState();
    const method = input.shippingMethod ?? "standard";

    // ---- split by seller and price every order
    const shares = allocateDiscount(lines, couponDiscount);
    lines.forEach((l, i) => {
      l.discountShare = shares[i];
    });
    const bySeller = new Map();
    for (const l of lines) {
      const k = l.sellerId ?? 0;
      if (!bySeller.has(k)) bySeller.set(k, []);
      bySeller.get(k).push(l);
    }
    const plans = [];
    for (const [sellerKey, ls] of bySeller) {
      const sellerState = sellerKey
        ? await this.sellers.stateOf(sellerKey)
        : home;
      const subtotal = round2(ls.reduce((s, l) => s + l.lineTotal, 0));
      const discount = round2(ls.reduce((s, l) => s + l.discountShare, 0));
      let cgst = 0;
      let sgst = 0;
      let igst = 0;
      const taxed = ls.map((l) => {
        const t = this.tax.split({
          taxable: l.lineTotal - l.discountShare,
          rate: l.taxRate,
          sellerState,
          shipToState: address.state,
        });
        cgst += t.cgst;
        sgst += t.sgst;
        igst += t.igst;
        return { ...l, taxAmount: t.total };
      });
      const ship = await this.shipping.estimate({
        weightKg: ls.reduce((s, l) => s + l.weightKg * l.quantity, 0),
        orderValue: round2(subtotal - discount),
        state: address.state,
        method,
        cod,
      });
      const tax = round2(cgst + sgst + igst);
      plans.push({
        sellerId: sellerKey || null,
        lines: taxed,
        subtotal,
        discount,
        cgst: round2(cgst),
        sgst: round2(sgst),
        igst: round2(igst),
        tax,
        shippingFee: ship.fee,
        total: round2(subtotal - discount + tax + ship.fee),
        estimatedDelivery: ship.estimatedDelivery,
      });
    }
    const totals = {
      subtotal: round2(plans.reduce((s, p) => s + p.subtotal, 0)),
      discount: round2(plans.reduce((s, p) => s + p.discount, 0)),
      tax: round2(plans.reduce((s, p) => s + p.tax, 0)),
      shipping: round2(plans.reduce((s, p) => s + p.shippingFee, 0)),
    };
    totals.grand = round2(
      totals.subtotal - totals.discount + totals.tax + totals.shipping,
    );
    if (cod) {
      const max = await this.settings.get("cod_max_amount", 50000);
      if (totals.grand > max)
        throw new BusinessRuleError(
          `Cash on delivery is available up to ${max}`,
        );
    }
    const groupNumber = businessNumber("GRP");

    // ---- reserve stock, then the coupon (compensate on any later failure)
    await this.inventory.reserve(
      groupNumber,
      lines.map((l) => ({
        variantId: l.variantId,
        quantity: l.quantity,
        label: l.name,
      })),
    );
    let couponReserved = false;
    try {
      if (couponCode) {
        const v = await this.coupons.validate({
          code: couponCode,
          userId: user.id,
          subtotal: priced.summary.subtotal,
          lines: lines.map((l) => ({
            categoryId: l.categoryId,
            lineTotal: l.lineTotal,
          })),
        });
        await this.coupons.reserveUsage({
          couponId: v.couponId,
          userId: user.id,
          groupNumber,
          discount: couponDiscount,
        });
        couponReserved = true;
      }
      const group = await this.sq.transaction(async (t) => {
        const g = await this.m.OrderGroup.create(
          {
            groupNumber,
            userId: user.id,
            userEmail: user.email,
            paymentMethod: input.paymentMethod,
            paymentStatus: "pending",
            couponCode,
            subtotal: totals.subtotal,
            discountTotal: totals.discount,
            taxTotal: totals.tax,
            shippingTotal: totals.shipping,
            grandTotal: totals.grand,
            shippingAddress: address,
            idempotencyKey: idempotencyKey ?? null,
            notes: input.notes,
          },
          { transaction: t },
        );
        for (const p of plans) {
          const o = await this.m.Order.create(
            {
              orderNumber: businessNumber("ORD"),
              groupId: g.id,
              userId: user.id,
              sellerId: p.sellerId,
              status: OS.PENDING,
              subtotal: p.subtotal,
              discount: p.discount,
              taxCgst: p.cgst,
              taxSgst: p.sgst,
              taxIgst: p.igst,
              taxTotal: p.tax,
              shippingFee: p.shippingFee,
              total: p.total,
              couponCode,
              shippingAddress: address,
              shippingMethod: method,
              estimatedDelivery: p.estimatedDelivery,
              placedAt: new Date(),
            },
            { transaction: t },
          );
          await this.m.OrderItem.bulkCreate(
            p.lines.map((l) => ({
              orderId: o.id,
              productId: l.productId,
              variantId: l.variantId,
              sellerId: p.sellerId,
              sku: l.sku,
              name: l.name,
              attributes: { ...l.attributes, variant: l.variantName },
              imageUrl: l.imageUrl,
              unitPrice: l.unitPrice,
              quantity: l.quantity,
              discount: l.discountShare,
              taxRate: l.taxRate,
              taxAmount: l.taxAmount,
              lineTotal: l.lineTotal,
            })),
            { transaction: t },
          );
          await this.m.OrderStatusHistory.create(
            {
              orderId: o.id,
              toStatus: OS.PENDING,
              note: "Order placed",
              changedBy: user.id,
            },
            { transaction: t },
          );
        }
        return g;
      });
      eventBus.publish("order.checkout_started", {
        groupNumber,
        userId: user.id,
      });

      // ---- payment
      const pay = await this.payments.charge({
        groupNumber,
        userId: user.id,
        amount: totals.grand,
        method: input.paymentMethod,
        token: input.paymentToken,
        idempotencyKey,
      });
      await group.update({ paymentStatus: pay.payment.status });
      if (
        pay.outcome === "succeeded" ||
        (pay.outcome === "cod_pending" &&
          (await this.settings.get("order_auto_confirm_cod", true)))
      )
        await this.confirmGroup(groupNumber, { cartId: cart.id });
      else if (pay.outcome === "failed") {
        await this.failGroup(groupNumber, pay.reason);
        throw new AppError(
          402,
          "PAYMENT_FAILED",
          pay.reason ?? "Payment failed",
          {
            groupNumber,
            orders: await this.#orderNumbers(group.id),
            hint: "Your cart is unchanged; fix the payment method and place the order again",
          },
        );
      }
      return {
        ...(await this.#result(group.id)),
        payment: {
          outcome: pay.outcome,
          status: pay.payment.status,
          method: input.paymentMethod,
        },
      };
    } catch (e) {
      if (!(e instanceof AppError && e.status === 402)) {
        await this.inventory
          .release(groupNumber, "checkout failed")
          .catch(() => {});
        if (couponReserved)
          await this.coupons.revertUsage(groupNumber).catch(() => {});
        await this.#failIfPersisted(groupNumber, e.message);
      }
      throw e;
    }
  }
  async #resolveAddress(user, input) {
    if (input.shippingAddressId) {
      const a = await this.users.getAddress(user.id, input.shippingAddressId);
      return {
        fullName: a.fullName,
        phone: a.phone,
        line1: a.line1,
        line2: a.line2,
        city: a.city,
        state: a.state,
        postalCode: a.postalCode,
        country: a.country,
      };
    }
    return input.shippingAddress;
  }
  async #orderNumbers(groupId) {
    return (
      await this.m.Order.findAll({
        where: { groupId },
        attributes: ["orderNumber"],
      })
    ).map((o) => o.orderNumber);
  }
  async #failIfPersisted(groupNumber, reason) {
    const g = await this.m.OrderGroup.findOne({ where: { groupNumber } });
    if (g) await this.failGroup(groupNumber, reason).catch(() => {});
  }
  async #result(groupId) {
    const g = await this.m.OrderGroup.findByPk(groupId, {
      include: [
        {
          model: this.m.Order,
          as: "orders",
          include: [{ model: this.m.OrderItem, as: "items" }],
        },
      ],
    });
    return { group: groupDto(g), orders: g.orders.map((o) => orderDto(o)) };
  }
  async #publishPlaced(groupId) {
    const g = await this.m.OrderGroup.findByPk(groupId, {
      include: [
        {
          model: this.m.Order,
          as: "orders",
          include: [{ model: this.m.OrderItem, as: "items" }],
        },
      ],
    });
    for (const o of g.orders)
      eventBus.publish(EVENTS.ORDER_PLACED, {
        orderId: o.id,
        orderNumber: o.orderNumber,
        groupNumber: g.groupNumber,
        userId: o.userId,
        userEmail: g.userEmail,
        sellerId: o.sellerId,
        subtotal: Number(o.subtotal),
        discount: Number(o.discount),
        tax: Number(o.taxTotal),
        shipping: Number(o.shippingFee),
        total: Number(o.total),
        couponCode: o.couponCode,
        items: o.items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          name: i.name,
          quantity: i.quantity,
          unitPrice: Number(i.unitPrice),
          lineTotal: Number(i.lineTotal),
        })),
      });
  }

  /** Payment succeeded (synchronously, via webhook or COD collection): confirm every pending order of the group. Idempotent. */
  async confirmGroup(groupNumber, opts = {}) {
    return withLock(
      `confirm:${groupNumber}`,
      () => this.#confirmGroup(groupNumber, opts),
      { ttlMs: 20000, waitMs: 8000 },
    );
  }
  async #confirmGroup(groupNumber, { cartId } = {}) {
    const group = await this.m.OrderGroup.findOne({
      where: { groupNumber },
      include: [
        {
          model: this.m.Order,
          as: "orders",
          include: [{ model: this.m.OrderItem, as: "items" }],
        },
      ],
    });
    if (!group) return;
    const pending = group.orders.filter(
      (o) => o.status === OS.PENDING || o.status === OS.PAYMENT_FAILED,
    );
    if (!pending.length) return;
    await this.inventory.commit(groupNumber);
    await this.coupons.markUsed(groupNumber);
    for (const o of pending) {
      await this.#setStatus(o, OS.CONFIRMED, { note: "Payment received" });
      await this.#createShipment(o, group).catch((e) =>
        logger.error(
          `shipment creation failed for ${o.orderNumber}: ${e.message}`,
        ),
      );
      await this.products.addSales(o.items);
      eventBus.publish(EVENTS.ORDER_STATUS_CHANGED, {
        orderId: o.id,
        orderNumber: o.orderNumber,
        userId: o.userId,
        status: OS.CONFIRMED,
        previous: OS.PENDING,
        total: Number(o.total),
      });
    }
    if (group.paymentStatus === "pending")
      await group.update({ paymentStatus: "succeeded" });
    await this.#publishPlaced(group.id);
    const cid =
      cartId ??
      (
        await this.cart.resolve(
          { user: { id: group.userId } },
          { create: false },
        )
      )?.id;
    if (cid) await this.cart.markConverted(cid);
  }
  async failGroup(groupNumber, reason) {
    const group = await this.m.OrderGroup.findOne({
      where: { groupNumber },
      include: [{ model: this.m.Order, as: "orders" }],
    });
    if (!group) return;
    for (const o of group.orders.filter((x) => x.status === OS.PENDING))
      await this.#setStatus(o, OS.PAYMENT_FAILED, {
        note: reason?.slice(0, 280),
      });
    await this.inventory.release(groupNumber, "payment failed");
    await this.coupons.revertUsage(groupNumber);
    await group.update({ paymentStatus: "failed" });
  }
  async #createShipment(order, group) {
    const items =
      order.items ??
      (await this.m.OrderItem.findAll({ where: { orderId: order.id } }));
    const info = await this.products.pricingInfo(items.map((i) => i.variantId));
    const weightKg = round2(
      items.reduce(
        (s, i) => s + (info.get(i.variantId)?.weightKg ?? 0.5) * i.quantity,
        0,
      ),
    );
    const s = await this.shipping.createShipment({
      orderId: order.id,
      orderNumber: order.orderNumber,
      userId: order.userId,
      toAddress: order.shippingAddress,
      weightKg,
      method: order.shippingMethod,
      fee: Number(order.shippingFee),
      state: order.shippingAddress.state,
      cod: group.paymentMethod === "cod",
    });
    await order.update({
      trackingNumber: s.trackingNumber,
      carrier: s.carrier,
      estimatedDelivery: s.estimatedDelivery,
    });
    await this.#setStatus(order, OS.PROCESSING, {
      note: `Shipment ${s.trackingNumber} created (${s.carrier})`,
    });
  }

  // ------------------------------------------------------------------ lifecycle
  async #setStatus(order, to, { note, actor, t } = {}) {
    const from = order.status;
    if (from === to) return order;
    if (!(ORDER_TRANSITIONS[from] ?? []).includes(to))
      throw new ConflictError(
        `Order ${order.orderNumber} cannot move from ${from} to ${to}`,
        { allowed: ORDER_TRANSITIONS[from] },
      );
    const patch = {
      status: to,
      ...(to === OS.DELIVERED ? { deliveredAt: new Date() } : {}),
      ...(to === OS.CANCELLED ? { cancelledAt: new Date() } : {}),
    };
    await order.update(patch, { transaction: t });
    await this.m.OrderStatusHistory.create(
      {
        orderId: order.id,
        fromStatus: from,
        toStatus: to,
        note,
        changedBy: actor?.id,
      },
      { transaction: t },
    );
    return order;
  }
  /** Staff action: only the manual steps (processing / cancelled). Shipped / out_for_delivery / delivered are driven by the shipment lifecycle. */
  async updateStatus(id, status, { note, actor }) {
    const o = await this.m.Order.findByPk(id, {
      include: [{ model: this.m.OrderItem, as: "items" }],
    });
    if (!o) throw new NotFoundError("Order not found");
    if (status === OS.CANCELLED)
      return this.cancel(id, {
        actor,
        reason: note ?? "Cancelled by staff",
        byStaff: true,
      });
    if (![OS.PROCESSING].includes(status))
      throw new BusinessRuleError(
        "Shipped, out_for_delivery and delivered are set by shipment updates (PATCH /shipping/shipments/:id/status)",
      );
    const prev = o.status;
    await this.#setStatus(o, status, { note, actor });
    eventBus.publish(EVENTS.ORDER_STATUS_CHANGED, {
      orderId: o.id,
      orderNumber: o.orderNumber,
      userId: o.userId,
      status,
      previous: prev,
    });
    return this.get(id, actor);
  }
  /** Shipment lifecycle -> order status (called by the event listener). */
  async applyShipmentStatus({ orderId, status, type }) {
    if (type === "return") return;
    const map = {
      picked_up: OS.SHIPPED,
      in_transit: OS.SHIPPED,
      out_for_delivery: OS.OUT_FOR_DELIVERY,
      delivered: OS.DELIVERED,
    };
    const target = map[status];
    if (!target) return;
    const o = await this.m.Order.findByPk(orderId);
    if (
      !o ||
      o.status === target ||
      [OS.CANCELLED, OS.RETURNED, OS.DELIVERED].includes(o.status)
    )
      return;
    const prev = o.status;
    if (o.status === OS.CONFIRMED && target !== OS.CONFIRMED)
      await this.#setStatus(o, OS.PROCESSING, { note: "Packed" });
    if (target === OS.OUT_FOR_DELIVERY && o.status === OS.PROCESSING)
      await this.#setStatus(o, OS.SHIPPED, { note: "Shipped" });
    await this.#setStatus(o, target, {
      note: `Shipment ${status.replace(/_/g, " ")}`,
    });
    eventBus.publish(EVENTS.ORDER_STATUS_CHANGED, {
      orderId: o.id,
      orderNumber: o.orderNumber,
      userId: o.userId,
      status: target,
      previous: prev,
      trackingNumber: o.trackingNumber,
    });
    if (target === OS.DELIVERED && (await this.m.Group?.findOne?.call(null))) {
      /* noop */
    }
    if (target === OS.DELIVERED) {
      const g = await this.m.OrderGroup.findByPk(o.groupId);
      if (g?.paymentMethod === "cod" && g.paymentStatus === "cod_pending") {
        await this.payments
          .markPaid(g.groupNumber)
          .catch((e) => logger.warn("COD collection failed: " + e.message));
        await g.update({ paymentStatus: "succeeded" });
      }
    }
  }
  async cancel(id, { actor, reason, byStaff = false }) {
    const o = await this.m.Order.findByPk(id, {
      include: [
        { model: this.m.OrderItem, as: "items" },
        { model: this.m.OrderGroup, as: "group" },
      ],
    });
    if (!o) throw new NotFoundError("Order not found");
    if (!byStaff && !isStaff(actor) && o.userId !== actor.id)
      throw new ForbiddenError();
    if (
      ![OS.PENDING, OS.CONFIRMED, OS.PROCESSING, OS.PAYMENT_FAILED].includes(
        o.status,
      )
    )
      throw new BusinessRuleError(
        o.status === OS.CANCELLED
          ? "The order is already cancelled"
          : `An order that is ${o.status.replace(/_/g, " ")} cannot be cancelled; request a return instead`,
      );
    const wasPending =
      o.status === OS.PENDING || o.status === OS.PAYMENT_FAILED;
    const prev = o.status;
    await this.#setStatus(o, OS.CANCELLED, { note: reason, actor });
    await o.update({ cancelReason: reason?.slice(0, 290) });
    if (wasPending)
      await this.inventory.release(o.group.groupNumber, "order cancelled");
    else
      for (const i of o.items)
        await this.inventory
          .restock({
            variantId: i.variantId,
            productId: i.productId,
            warehouseId: i.warehouseId,
            quantity: i.quantity,
            reference: o.orderNumber,
          })
          .catch((e) => logger.error("restock failed: " + e.message));
    await this.shipping.cancelForOrder?.(o.id, reason).catch?.(() => {});
    const siblings = await this.m.Order.count({
      where: { groupId: o.groupId, status: { [Op.ne]: OS.CANCELLED } },
    });
    if (!siblings) await this.coupons.revertUsage(o.group.groupNumber);
    let refund = null;
    if (
      !wasPending &&
      ["succeeded", "partially_refunded"].includes(o.group.paymentStatus)
    )
      refund = await this.payments
        .refund({
          groupNumber: o.group.groupNumber,
          amount: Number(o.total),
          reason: `Order ${o.orderNumber} cancelled`,
          orderNumber: o.orderNumber,
          orderId: o.id,
          actor,
          idempotencyKey: `cancel:${o.orderNumber}`,
        })
        .catch((e) => {
          logger.error("cancel refund failed: " + e.message);
          return { failed: true };
        });
    eventBus.publish(EVENTS.ORDER_CANCELLED, {
      orderId: o.id,
      orderNumber: o.orderNumber,
      userId: o.userId,
      reason,
      total: Number(o.total),
      subtotal: Number(o.subtotal),
      discount: Number(o.discount),
      tax: Number(o.taxTotal),
      shipping: Number(o.shippingFee),
      refunded: !!refund && !refund.failed && !refund.skipped,
      previous: prev,
      items: o.items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      })),
    });
    return { ...(await this.get(id, actor)), refund };
  }
  /** Called by the Returns module after goods are received back. */
  async applyReturn(orderId, lines) {
    return this.sq.transaction(async (t) => {
      const items = await this.m.OrderItem.findAll({
        where: { orderId },
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      for (const l of lines) {
        const it = items.find((x) => x.id === l.orderItemId);
        if (it)
          await it.update(
            { returnedQty: it.returnedQty + l.quantity },
            { transaction: t },
          );
      }
      const fresh = await this.m.OrderItem.findAll({
        where: { orderId },
        transaction: t,
      });
      const all = fresh.every((i) => i.returnedQty >= i.quantity);
      const o = await this.m.Order.findByPk(orderId, { transaction: t });
      await this.#setStatus(o, all ? OS.RETURNED : OS.PARTIALLY_RETURNED, {
        note: all ? "All items returned" : "Some items returned",
        t,
      }).catch(() => {});
      return { status: o.status };
    });
  }

  // ------------------------------------------------------------------ queries
  async assertAccess(orderId, user) {
    const o = await this.m.Order.findByPk(orderId, {
      attributes: ["id", "userId", "sellerId"],
    });
    if (!o) throw new NotFoundError("Order not found");
    if (
      isStaff(user) ||
      o.userId === user.id ||
      (o.sellerId && o.sellerId === user.id)
    )
      return o;
    throw new ForbiddenError();
  }
  async get(id, user) {
    await this.assertAccess(id, user);
    const o = await this.orders.findById(id, {
      include: this.orders.detailInclude(),
    });
    return orderDto(o, { detail: true });
  }
  async byNumber(orderNumber, user) {
    const o = await this.orders.findOne(
      { orderNumber },
      { include: this.orders.detailInclude() },
    );
    if (!o) throw new NotFoundError("Order not found");
    await this.assertAccess(o.id, user);
    return orderDto(o, { detail: true });
  }
  async groupByNumber(groupNumber, user) {
    const g = await this.m.OrderGroup.findOne({
      where: { groupNumber },
      include: [
        {
          model: this.m.Order,
          as: "orders",
          include: [{ model: this.m.OrderItem, as: "items" }],
        },
      ],
    });
    if (!g) throw new NotFoundError("Order group not found");
    if (!isStaff(user) && g.userId !== user.id) throw new ForbiddenError();
    return groupDto(g);
  }
  async #list(where, { page, pageSize, sort }) {
    const r = await this.orders.paginate({
      where,
      include: [
        {
          model: this.m.OrderItem,
          as: "items",
          attributes: [
            "id",
            "name",
            "quantity",
            "imageUrl",
            "unitPrice",
            "lineTotal",
            "productId",
            "variantId",
            "sku",
            "returnedQty",
          ],
        },
      ],
      order:
        sort === "oldest"
          ? [["id", "ASC"]]
          : sort === "total_desc"
            ? [["total", "DESC"]]
            : [["id", "DESC"]],
      page,
      pageSize,
      distinct: true,
    });
    return { items: r.items.map((o) => orderDto(o)), meta: r.meta };
  }
  #filters(q) {
    const w = {};
    if (q.status) w.status = q.status;
    if (q.from || q.to)
      w.createdAt = {
        ...(q.from ? { [Op.gte]: new Date(q.from) } : {}),
        ...(q.to ? { [Op.lte]: new Date(q.to) } : {}),
      };
    if (q.q) w.orderNumber = { [Op.like]: `%${q.q}%` };
    if (q.minTotal) w.total = { [Op.gte]: q.minTotal };
    if (q.userId) w.userId = q.userId;
    return w;
  }
  mine(user, q) {
    return this.#list({ ...this.#filters(q), userId: user.id }, q);
  }
  forSeller(user, q) {
    return this.#list({ ...this.#filters(q), sellerId: user.id }, q);
  }
  search(q) {
    return this.#list(this.#filters(q), q);
  }
  async userOrderCount(userId) {
    return this.m.Order.count({
      where: {
        userId,
        status: { [Op.notIn]: [OS.CANCELLED, OS.PAYMENT_FAILED, OS.PENDING] },
      },
    });
  }
  async hasPurchased(userId, productId) {
    const row = await this.m.OrderItem.findOne({
      where: { productId },
      include: [
        {
          model: this.m.Order,
          where: {
            userId,
            status: { [Op.in]: [OS.DELIVERED, OS.PARTIALLY_RETURNED] },
          },
          attributes: ["id"],
        },
      ],
    });
    return row?.orderId ?? null;
  }
  async purchaseSummary(userId) {
    const [s] = await this.sq.query(
      "SELECT COUNT(*) AS orders, COALESCE(SUM(total),0) AS spent, MAX(created_at) AS last FROM orders WHERE user_id = :userId AND status NOT IN ('cancelled','pending','payment_failed')",
      { replacements: { userId }, type: QueryTypes.SELECT },
    );
    const recent = await this.m.Order.findAll({
      where: { userId },
      order: [["id", "DESC"]],
      limit: 10,
      include: [{ model: this.m.OrderItem, as: "items" }],
    });
    return {
      orders: Number(s.orders),
      totalSpent: round2(Number(s.spent)),
      lastOrderAt: s.last,
      recentOrders: recent.map((o) => orderDto(o)),
    };
  }
  async getForReturn(orderId, user) {
    await this.assertAccess(orderId, user);
    return this.m.Order.findByPk(orderId, {
      include: [
        { model: this.m.OrderItem, as: "items" },
        { model: this.m.OrderGroup, as: "group" },
      ],
    });
  }
  /** Job: orders that never got paid (e.g. abandoned 3-D-Secure) are cancelled once their stock reservation window has passed. */
  async cancelStalePending() {
    const mins = await this.settings.get("reservation_ttl_minutes", 15);
    const cutoff = new Date(Date.now() - (mins + 5) * 60000);
    const stale = await this.m.Order.findAll({
      where: { status: OS.PENDING, createdAt: { [Op.lt]: cutoff } },
      limit: 100,
    });
    let n = 0;
    for (const o of stale) {
      try {
        await this.cancel(o.id, {
          actor: { id: null, roles: ["admin"] },
          reason: "Payment not completed in time",
          byStaff: true,
        });
        n++;
      } catch (e) {
        logger.warn(`stale cancel ${o.orderNumber}: ${e.message}`);
      }
    }
    return n;
  }
  /** Ground truth per day straight from the order database (used by the analytics reconciliation job). */
  async dailyTotals(from, to) {
    const base =
      "o.status NOT IN ('pending','payment_failed','cancelled') AND DATE(o.placed_at) BETWEEN :from AND :to";
    const days = await this.sq.query(
      `SELECT DATE(o.placed_at) AS day, COUNT(*) AS orders, COALESCE(SUM(o.subtotal),0) AS gross, COALESCE(SUM(o.discount),0) AS discount, COALESCE(SUM(o.tax_total),0) AS tax, COALESCE(SUM(o.shipping_fee),0) AS shipping FROM orders o WHERE ${base} GROUP BY DATE(o.placed_at)`,
      { replacements: { from, to }, type: QueryTypes.SELECT },
    );
    const items = await this.sq.query(
      `SELECT DATE(o.placed_at) AS day, COALESCE(SUM(i.quantity),0) AS items FROM orders o JOIN order_items i ON i.order_id = o.id WHERE ${base} GROUP BY DATE(o.placed_at)`,
      { replacements: { from, to }, type: QueryTypes.SELECT },
    );
    const byDay = new Map(items.map((x) => [String(x.day), Number(x.items)]));
    return days.map((d) => ({ ...d, items: byDay.get(String(d.day)) ?? 0 }));
  }
  async sellerSales() {
    return this.sq.query("SELECT * FROM v_seller_sales", {
      type: QueryTypes.SELECT,
    });
  }
  async stats({ sellerId } = {}) {
    const rows = await this.sq.query("CALL sp_order_status_counts(:sid)", {
      replacements: { sid: sellerId ?? null },
    });
    const byStatus = {};
    let revenue = 0;
    for (const r of rows) {
      byStatus[r.status] = Number(r.orders);
      if (![OS.CANCELLED, OS.PENDING, OS.PAYMENT_FAILED].includes(r.status))
        revenue += Number(r.amount);
    }
    return {
      byStatus,
      totalOrders: Object.values(byStatus).reduce((s, x) => s + x, 0),
      revenue: round2(revenue),
    };
  }
}
