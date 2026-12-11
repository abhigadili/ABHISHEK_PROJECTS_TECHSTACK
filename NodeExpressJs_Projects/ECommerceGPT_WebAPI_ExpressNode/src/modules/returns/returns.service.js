/** Returns & refunds: request, eligibility (delivered + return window + returnable quantity), approve/reject, pickup shipment, receive, refund, inventory restoration, history. */
import { Op } from "sequelize";
import { BaseRepository } from "../../repositories/BaseRepository.js";
import {
  BusinessRuleError,
  NotFoundError,
  ForbiddenError,
  ConflictError,
} from "../../errors/AppError.js";
import {
  EVENTS,
  ORDER_STATUS as OS,
  RETURN_STATUS as RS,
  RETURN_REASONS,
} from "../../constants/index.js";
import { eventBus } from "../../events/eventBus.js";
import { businessNumber } from "../../utils/crypto.js";
import { round2 } from "../../utils/money.js";
import { isStaff } from "../../middleware/auth.js";
import { logger } from "../../config/logger.js";

const FLOW = {
  [RS.REQUESTED]: [RS.APPROVED, RS.REJECTED],
  [RS.APPROVED]: [RS.PICKUP_SCHEDULED, RS.REJECTED],
  [RS.PICKUP_SCHEDULED]: [RS.RECEIVED],
  [RS.RECEIVED]: [RS.REFUND_INITIATED, RS.REFUNDED],
  [RS.REFUND_INITIATED]: [RS.REFUNDED],
  [RS.REFUNDED]: [RS.CLOSED],
  [RS.REJECTED]: [],
  [RS.CLOSED]: [],
};
const dto = (r) => ({
  id: r.id,
  returnNumber: r.returnNumber,
  orderId: r.orderId,
  orderNumber: r.orderNumber,
  status: r.status,
  reasonCode: r.reasonCode,
  description: r.description,
  refundAmount: Number(r.refundAmount),
  decisionNote: r.decisionNote,
  pickupShipmentId: r.pickupShipmentId,
  createdAt: r.createdAt,
  ...(r.items
    ? {
        items: r.items.map((i) => ({
          orderItemId: i.orderItemId,
          productId: i.productId,
          variantId: i.variantId,
          quantity: i.quantity,
          condition: i.itemCondition,
          refundAmount: Number(i.refundAmount),
        })),
      }
    : {}),
  ...(r.history
    ? {
        history: r.history.map((h) => ({
          from: h.fromStatus,
          to: h.toStatus,
          note: h.note,
          at: h.createdAt,
        })),
      }
    : {}),
});

export class ReturnService {
  constructor({
    models,
    orderService,
    paymentService,
    shippingService,
    inventoryService,
    settingsService,
  }) {
    this.m = models.return;
    this.orders = orderService;
    this.payments = paymentService;
    this.shipping = shippingService;
    this.inventory = inventoryService;
    this.settings = settingsService;
    this.repo = new BaseRepository(this.m.ReturnRequest);
  }
  static include(m) {
    return [
      { model: m.ReturnItem, as: "items" },
      {
        model: m.ReturnStatusHistory,
        as: "history",
        separate: true,
        order: [["id", "ASC"]],
      },
    ];
  }
  async #set(r, to, { note, actor } = {}) {
    const from = r.status;
    if (!(FLOW[from] ?? []).includes(to))
      throw new ConflictError(`Return cannot move from ${from} to ${to}`, {
        allowed: FLOW[from],
      });
    await r.update({ status: to });
    await this.m.ReturnStatusHistory.create({
      returnId: r.id,
      fromStatus: from,
      toStatus: to,
      note,
      changedBy: actor?.id,
    });
    eventBus.publish(EVENTS.RETURN_STATUS, {
      returnId: r.id,
      returnNumber: r.returnNumber,
      orderNumber: r.orderNumber,
      userId: r.userId,
      status: to,
      note,
    });
  }

  /** Which items of an order can still be returned, and why not. */
  async eligibility(orderId, user) {
    const o = await this.orders.getForReturn(orderId, user);
    const days = await this.settings.get("return_window_days", 7);
    let reason = null;
    if (![OS.DELIVERED, OS.PARTIALLY_RETURNED].includes(o.status))
      reason = `Only delivered orders can be returned (this order is ${o.status.replace(/_/g, " ")})`;
    else {
      const deadline = new Date(+o.deliveredAt + days * 86400000);
      if (Date.now() > +deadline)
        reason = `The ${days}-day return window ended on ${deadline.toISOString().slice(0, 10)}`;
    }
    const open = await this.m.ReturnRequest.findAll({
      where: { orderId, status: { [Op.notIn]: [RS.REJECTED, RS.CLOSED] } },
      include: [{ model: this.m.ReturnItem, as: "items" }],
    });
    const pending = new Map();
    for (const r of open.filter((x) => ![RS.REFUNDED].includes(x.status)))
      for (const i of r.items)
        pending.set(
          i.orderItemId,
          (pending.get(i.orderItemId) ?? 0) + i.quantity,
        );
    const items = o.items.map((i) => ({
      orderItemId: i.id,
      name: i.name,
      quantity: i.quantity,
      returnedQty: i.returnedQty,
      inProgressQty: pending.get(i.id) ?? 0,
      returnableQty: Math.max(
        0,
        i.quantity - i.returnedQty - (pending.get(i.id) ?? 0),
      ),
    }));
    return {
      orderId,
      orderNumber: o.orderNumber,
      eligible: !reason && items.some((i) => i.returnableQty > 0),
      reason:
        reason ??
        (items.some((i) => i.returnableQty > 0)
          ? null
          : "All items are already returned or in a return"),
      windowDays: days,
      reasons: RETURN_REASONS,
      items,
      _order: o,
    };
  }
  async request(user, { orderId, reasonCode, description, items }) {
    const e = await this.eligibility(orderId, user);
    if (!e.eligible) throw new BusinessRuleError(e.reason);
    const o = e._order;
    if (o.userId !== user.id)
      throw new ForbiddenError("Only the customer can request a return");
    let refund = 0;
    const lines = [];
    for (const l of items) {
      const it = o.items.find((x) => x.id === l.orderItemId);
      const el = e.items.find((x) => x.orderItemId === l.orderItemId);
      if (!it)
        throw new BusinessRuleError(
          `Item ${l.orderItemId} does not belong to this order`,
        );
      if (l.quantity > el.returnableQty)
        throw new BusinessRuleError(
          `Only ${el.returnableQty} unit(s) of "${it.name}" can be returned`,
        );
      const amount = round2(
        ((Number(it.lineTotal) - Number(it.discount) + Number(it.taxAmount)) /
          it.quantity) *
          l.quantity,
      );
      refund += amount;
      lines.push({ it, qty: l.quantity, amount });
    }
    const ret = await this.m.ReturnRequest.sequelize.transaction(async (t) => {
      const r = await this.m.ReturnRequest.create(
        {
          returnNumber: businessNumber("RET"),
          orderId,
          orderNumber: o.orderNumber,
          userId: user.id,
          sellerId: o.sellerId,
          status: RS.REQUESTED,
          reasonCode,
          description,
          refundAmount: round2(refund),
        },
        { transaction: t },
      );
      await this.m.ReturnItem.bulkCreate(
        lines.map((l) => ({
          returnId: r.id,
          orderItemId: l.it.id,
          productId: l.it.productId,
          variantId: l.it.variantId,
          quantity: l.qty,
          refundAmount: l.amount,
        })),
        { transaction: t },
      );
      await this.m.ReturnStatusHistory.create(
        {
          returnId: r.id,
          toStatus: RS.REQUESTED,
          note: "Return requested",
          changedBy: user.id,
        },
        { transaction: t },
      );
      return r;
    });
    eventBus.publish(EVENTS.RETURN_STATUS, {
      returnId: ret.id,
      returnNumber: ret.returnNumber,
      orderNumber: o.orderNumber,
      userId: user.id,
      status: RS.REQUESTED,
    });
    return this.get(ret.id, user);
  }
  async decide(id, { approve, note }, actor) {
    const r = await this.m.ReturnRequest.findByPk(id);
    if (!r) throw new NotFoundError("Return not found");
    if (actor.id !== r.sellerId && !isStaff(actor)) throw new ForbiddenError();
    if (!approve) {
      await this.#set(r, RS.REJECTED, { note, actor });
      await r.update({ decisionNote: note, approvedBy: actor.id });
      return this.get(id, actor);
    }
    await this.#set(r, RS.APPROVED, { note, actor });
    await r.update({ decisionNote: note, approvedBy: actor.id });
    const o = await this.orders.getForReturn(r.orderId, actor);
    const s = await this.shipping.createShipment({
      orderId: r.orderId,
      orderNumber: r.orderNumber,
      userId: r.userId,
      toAddress: o.shippingAddress,
      weightKg: 1,
      type: "return",
      returnId: r.id,
      state: o.shippingAddress?.state,
    });
    await r.update({ pickupShipmentId: s.id });
    await this.#set(r, RS.PICKUP_SCHEDULED, {
      note: `Pickup booked, tracking ${s.trackingNumber}`,
      actor,
    });
    return this.get(id, actor);
  }
  /** Shipment event: the return parcel reached the warehouse -> receive, restock, refund. */
  async onReturnShipment({ returnId, status }) {
    if (status !== "returned_to_warehouse" || !returnId) return;
    const r = await this.m.ReturnRequest.findByPk(returnId, {
      include: [{ model: this.m.ReturnItem, as: "items" }],
    });
    if (!r || r.status !== RS.PICKUP_SCHEDULED) return;
    await this.#set(r, RS.RECEIVED, {
      note: "Items received at the warehouse",
    });
    for (const i of r.items) {
      await this.inventory.restock({
        variantId: i.variantId,
        productId: i.productId,
        warehouseId: i.warehouseId,
        quantity: i.quantity,
        reference: r.returnNumber,
      });
      await i.update({ itemCondition: "resellable" });
    }
    await this.orders.applyReturn(
      r.orderId,
      r.items.map((i) => ({
        orderItemId: i.orderItemId,
        quantity: i.quantity,
      })),
    );
    const o = await this.orders.getForReturn(r.orderId, {
      id: r.userId,
      roles: ["admin"],
    });
    await this.#set(r, RS.REFUND_INITIATED, { note: "Refund initiated" });
    try {
      const refund = await this.payments.refund({
        groupNumber: o.group.groupNumber,
        amount: Number(r.refundAmount),
        reason: `Return ${r.returnNumber}`,
        orderNumber: r.orderNumber,
        orderId: r.orderId,
        returnId: r.id,
        idempotencyKey: `return:${r.returnNumber}`,
      });
      await r.update({ refundId: refund.id ?? null });
      await this.#set(r, RS.REFUNDED, {
        note: refund.skipped ? refund.reason : "Refund completed",
      });
    } catch (e) {
      logger.error(`refund for ${r.returnNumber} failed: ${e.message}`);
      await this.m.ReturnStatusHistory.create({
        returnId: r.id,
        toStatus: RS.REFUND_INITIATED,
        note: "Refund failed, retry via POST /returns/:id/retry-refund",
      });
    }
  }
  async retryRefund(id, actor) {
    const r = await this.m.ReturnRequest.findByPk(id);
    if (!r) throw new NotFoundError("Return not found");
    if (r.status !== RS.REFUND_INITIATED)
      throw new BusinessRuleError(
        "Only returns with a pending refund can be retried",
      );
    const o = await this.orders.getForReturn(r.orderId, actor);
    const refund = await this.payments.refund({
      groupNumber: o.group.groupNumber,
      amount: Number(r.refundAmount),
      reason: `Return ${r.returnNumber}`,
      orderNumber: r.orderNumber,
      orderId: r.orderId,
      returnId: r.id,
      actor,
      idempotencyKey: `return:${r.returnNumber}`,
    });
    await r.update({ refundId: refund.id ?? null });
    await this.#set(r, RS.REFUNDED, {
      actor,
      note: "Refund completed (retry)",
    });
    return this.get(id, actor);
  }
  async close(id, actor) {
    const r = await this.m.ReturnRequest.findByPk(id);
    if (!r) throw new NotFoundError("Return not found");
    await this.#set(r, RS.CLOSED, { actor });
    return this.get(id, actor);
  }
  async get(id, user) {
    const r = await this.m.ReturnRequest.findByPk(id, {
      include: ReturnService.include(this.m),
    });
    if (!r) throw new NotFoundError("Return not found");
    if (!isStaff(user) && r.userId !== user.id && r.sellerId !== user.id)
      throw new ForbiddenError();
    return dto(r);
  }
  async #page(where, { page = 1, pageSize = 20 }) {
    const r = await this.repo.paginate({
      where,
      order: [["id", "DESC"]],
      page,
      pageSize,
      include: ReturnService.include(this.m),
      distinct: true,
    });
    return { items: r.items.map(dto), meta: r.meta };
  }
  mine(user, q) {
    return this.#page(
      { userId: user.id, ...(q.status ? { status: q.status } : {}) },
      q,
    );
  }
  forSeller(user, q) {
    return this.#page(
      { sellerId: user.id, ...(q.status ? { status: q.status } : {}) },
      q,
    );
  }
  search(q) {
    return this.#page(
      {
        ...(q.status ? { status: q.status } : {}),
        ...(q.orderNumber ? { orderNumber: q.orderNumber } : {}),
      },
      q,
    );
  }
  async stats() {
    const rows = await this.m.ReturnRequest.sequelize.query(
      "SELECT status, COUNT(*) c, COALESCE(SUM(refund_amount),0) a FROM return_requests GROUP BY status",
      { type: "SELECT" },
    );
    const reasons = await this.m.ReturnRequest.sequelize.query(
      "SELECT reason_code, COUNT(*) c FROM return_requests GROUP BY reason_code ORDER BY c DESC",
      { type: "SELECT" },
    );
    return {
      byStatus: Object.fromEntries(rows.map((r) => [r.status, Number(r.c)])),
      refundValue: round2(
        rows
          .filter((r) => r.status === RS.REFUNDED)
          .reduce((s, r) => s + Number(r.a), 0),
      ),
      topReasons: reasons.map((r) => ({
        reason: r.reason_code,
        count: Number(r.c),
      })),
    };
  }
}
