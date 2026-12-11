/** Shipping & delivery: partners, fee calculation, shipments, tracking numbers, status updates (state machine), delivery confirmation, estimated delivery dates. */
import { Op } from "sequelize";
import { CrudService } from "../../core/CrudService.js";
import { DeliveryProviderFactory } from "../../integrations/delivery.js";
import {
  BusinessRuleError,
  NotFoundError,
  ForbiddenError,
  ConflictError,
} from "../../errors/AppError.js";
import { round2 } from "../../utils/money.js";
import { EVENTS, SHIPMENT_STATUS as S } from "../../constants/index.js";
import { eventBus } from "../../events/eventBus.js";
import { isStaff } from "../../middleware/auth.js";
import { invalidate, cached } from "../../utils/cache.js";

const FORWARD = {
  [S.CREATED]: [S.PICKED_UP, S.FAILED],
  [S.PICKED_UP]: [S.IN_TRANSIT, S.FAILED],
  [S.IN_TRANSIT]: [S.OUT_FOR_DELIVERY, S.FAILED],
  [S.OUT_FOR_DELIVERY]: [S.DELIVERED, S.FAILED],
  [S.DELIVERED]: [],
  [S.FAILED]: [S.IN_TRANSIT],
};
const RETURN = {
  [S.CREATED]: [S.RETURN_PICKUP, S.FAILED],
  [S.RETURN_PICKUP]: [S.IN_TRANSIT],
  [S.IN_TRANSIT]: [S.RETURNED_TO_WAREHOUSE],
  [S.RETURNED_TO_WAREHOUSE]: [],
  [S.FAILED]: [S.RETURN_PICKUP],
};
const NEXT = {
  forward: [S.PICKED_UP, S.IN_TRANSIT, S.OUT_FOR_DELIVERY, S.DELIVERED],
  return: [S.RETURN_PICKUP, S.IN_TRANSIT, S.RETURNED_TO_WAREHOUSE],
};
const LOCATION = {
  picked_up: "Origin hub",
  in_transit: "Transit hub",
  out_for_delivery: "Local delivery centre",
  delivered: "Customer address",
  return_pickup: "Customer address",
  returned_to_warehouse: "Warehouse",
  failed: "Delivery attempt",
};
const DESCRIPTION = {
  created: "Shipment created",
  picked_up: "Picked up by delivery partner",
  in_transit: "In transit",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  failed: "Delivery attempt failed",
  return_pickup: "Return picked up from customer",
  returned_to_warehouse: "Return received at warehouse",
};

export function addBusinessDays(date, days) {
  const d = new Date(date);
  let n = days;
  while (n > 0) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0) n--;
  }
  return d;
} // Sundays do not count

export class ShippingService extends CrudService {
  constructor({ partnerRepo, models, settingsService, orderService }) {
    super(partnerRepo, {
      label: "Delivery partner",
      searchFields: ["name", "code"],
      sortable: ["name", "baseFee"],
    });
    this.m = models.shipping;
    this.settings = settingsService;
    this.orders = orderService;
  }
  async afterSave() {
    await invalidate("shipping");
  }
  async beforeSave(input) {
    return input.code ? { ...input, code: input.code.toUpperCase() } : input;
  }

  async #partners() {
    return cached("shipping", "partners", 120, async () =>
      (await this.repo.findAll({ isActive: true })).map((p) => p.toJSON()),
    );
  }
  #fee(p, weightKg, method) {
    const w = Math.max(1, Math.ceil(weightKg));
    const base = Number(p.baseFee) + Number(p.perKgFee) * (w - 1);
    return round2(
      method === "express" ? base * Number(p.expressMultiplier) : base,
    );
  }
  /** Options for every serviceable partner and method (cheapest first). Free shipping above the configured order value applies to standard delivery only. */
  async rates({ weightKg = 0.5, state, orderValue = 0, cod = false }) {
    const threshold = await this.settings.get("free_shipping_threshold", 999);
    const out = [];
    for (const p of await this.#partners()) {
      if (cod && !p.supportsCod) continue;
      if (
        state &&
        p.serviceableStates?.length &&
        !p.serviceableStates
          .map((s) => s.toLowerCase())
          .includes(String(state).toLowerCase())
      )
        continue;
      for (const method of ["standard", "express"]) {
        const raw = this.#fee(p, weightKg, method);
        const free = method === "standard" && orderValue >= threshold;
        const days =
          method === "express" ? p.etaDaysExpress : p.etaDaysStandard;
        out.push({
          partnerId: p.id,
          partner: p.name,
          code: p.code,
          method,
          fee: free ? 0 : raw,
          originalFee: raw,
          free,
          etaDays: days,
          estimatedDelivery: addBusinessDays(new Date(), days),
        });
      }
    }
    return out.sort((a, b) => a.fee - b.fee || a.etaDays - b.etaDays);
  }
  async estimate({
    weightKg,
    orderValue,
    state,
    method = "standard",
    cod = false,
  }) {
    const r =
      (await this.rates({ weightKg, state, orderValue, cod })).find(
        (x) => x.method === method,
      ) ??
      (await this.rates({ weightKg, orderValue, cod })).find(
        (x) => x.method === method,
      );
    if (!r) return { fee: 0, free: false };
    return {
      fee: r.fee,
      free: r.free,
      partner: r.partner,
      etaDays: r.etaDays,
      estimatedDelivery: r.estimatedDelivery,
    };
  }

  async createShipment({
    orderId,
    orderNumber,
    userId,
    toAddress,
    fromAddress,
    weightKg = 0.5,
    method = "standard",
    fee = 0,
    type = "forward",
    returnId,
    partnerCode,
    state,
    cod = false,
  }) {
    const partners = await this.#partners();
    const best = (
      await this.rates({
        weightKg,
        state: state ?? toAddress?.state,
        orderValue: 0,
        cod,
      })
    ).find((r) => r.method === method); // cheapest serviceable partner
    const pick = partnerCode
      ? partners.find((p) => p.code === partnerCode)
      : (partners.find((p) => p.id === best?.partnerId) ?? partners[0]);
    const partner = pick && (await this.repo.findById(pick.id));
    if (!partner)
      throw new BusinessRuleError(
        "No delivery partner is available for this shipment",
      );
    const adapter = DeliveryProviderFactory.for(partner.code);
    const consignment = await adapter.createConsignment({
      orderNumber,
      toAddress,
      weightKg,
    });
    const days =
      method === "express" ? partner.etaDaysExpress : partner.etaDaysStandard;
    const shipment = await this.m.Shipment.sequelize.transaction(async (t) => {
      const s = await this.m.Shipment.create(
        {
          orderId,
          orderNumber,
          userId,
          partnerId: partner.id,
          trackingNumber: consignment.trackingNumber,
          type,
          status: S.CREATED,
          fromAddress,
          toAddress,
          weightKg,
          fee,
          method,
          estimatedDelivery: addBusinessDays(new Date(), days),
          returnId,
        },
        { transaction: t },
      );
      await this.m.TrackingEvent.create(
        {
          shipmentId: s.id,
          status: S.CREATED,
          description: DESCRIPTION.created,
          location: "Warehouse",
        },
        { transaction: t },
      );
      return s;
    });
    eventBus.publish(EVENTS.SHIPMENT_STATUS, {
      shipmentId: shipment.id,
      orderId,
      orderNumber,
      userId,
      status: S.CREATED,
      type,
      trackingNumber: shipment.trackingNumber,
      carrier: partner.name,
      estimatedDelivery: shipment.estimatedDelivery,
    });
    return this.#dto(shipment, partner);
  }
  async updateStatus(id, status, { location, description, actor } = {}) {
    const s = await this.m.Shipment.findByPk(id, {
      include: [{ model: this.m.DeliveryPartner, as: "partner" }],
    });
    if (!s) throw new NotFoundError("Shipment not found");
    const allowed = (s.type === "return" ? RETURN : FORWARD)[s.status] ?? [];
    if (!allowed.includes(status))
      throw new ConflictError(
        `Cannot move a ${s.type} shipment from ${s.status} to ${status}`,
        { allowed },
      );
    await this.m.Shipment.sequelize.transaction(async (t) => {
      await s.update(
        {
          status,
          ...(status === S.DELIVERED || status === S.RETURNED_TO_WAREHOUSE
            ? { deliveredAt: new Date() }
            : {}),
        },
        { transaction: t },
      );
      await this.m.TrackingEvent.create(
        {
          shipmentId: s.id,
          status,
          location: location ?? LOCATION[status],
          description: description ?? DESCRIPTION[status],
        },
        { transaction: t },
      );
    });
    eventBus.publish(EVENTS.SHIPMENT_STATUS, {
      shipmentId: s.id,
      orderId: s.orderId,
      orderNumber: s.orderNumber,
      userId: s.userId,
      status,
      type: s.type,
      returnId: s.returnId,
      trackingNumber: s.trackingNumber,
      carrier: s.partner.name,
      actorId: actor?.id,
    });
    return this.get(s.id, { staffView: true });
  }
  /** Demo helper / cron: moves a shipment to its next lifecycle state. */
  async advance(id, actor) {
    const s = await this.m.Shipment.findByPk(id);
    if (!s) throw new NotFoundError("Shipment not found");
    const seq = NEXT[s.type];
    const next =
      seq[seq.indexOf(s.status) + 1] ??
      (s.status === S.CREATED ? seq[0] : null);
    if (!next)
      throw new BusinessRuleError("Shipment is already at its final state");
    return this.updateStatus(id, next, { actor });
  }
  async #dto(s, partner) {
    return {
      id: s.id,
      orderId: s.orderId,
      orderNumber: s.orderNumber,
      type: s.type,
      status: s.status,
      trackingNumber: s.trackingNumber,
      carrier: partner?.name ?? s.partner?.name,
      method: s.method,
      fee: Number(s.fee),
      weightKg: Number(s.weightKg),
      estimatedDelivery: s.estimatedDelivery,
      deliveredAt: s.deliveredAt,
      toAddress: s.toAddress,
      createdAt: s.createdAt,
      returnId: s.returnId,
    };
  }
  async get(id, { user, staffView } = {}) {
    const s = await this.m.Shipment.findByPk(id, {
      include: [
        { model: this.m.DeliveryPartner, as: "partner" },
        { model: this.m.TrackingEvent, as: "events" },
      ],
      order: [
        [{ model: this.m.TrackingEvent, as: "events" }, "occurredAt", "ASC"],
        [{ model: this.m.TrackingEvent, as: "events" }, "id", "ASC"],
      ],
    });
    if (!s) throw new NotFoundError("Shipment not found");
    if (!staffView && user && !isStaff(user) && s.userId !== user.id)
      throw new ForbiddenError();
    return {
      ...(await this.#dto(s)),
      events: s.events.map((e) => ({
        status: e.status,
        location: e.location,
        description: e.description,
        occurredAt: e.occurredAt,
      })),
    };
  }
  /** Public tracking by tracking number: no personal data. */
  async track(trackingNumber) {
    const s = await this.m.Shipment.findOne({
      where: { trackingNumber },
      include: [
        { model: this.m.DeliveryPartner, as: "partner" },
        { model: this.m.TrackingEvent, as: "events" },
      ],
      order: [[{ model: this.m.TrackingEvent, as: "events" }, "id", "ASC"]],
    });
    if (!s) throw new NotFoundError("Tracking number not found");
    return {
      trackingNumber: s.trackingNumber,
      carrier: s.partner.name,
      status: s.status,
      type: s.type,
      estimatedDelivery: s.estimatedDelivery,
      deliveredAt: s.deliveredAt,
      events: s.events.map((e) => ({
        status: e.status,
        location: e.location,
        description: e.description,
        occurredAt: e.occurredAt,
      })),
    };
  }
  async forOrder(orderId, user) {
    await this.orders.assertAccess(orderId, user);
    const rows = await this.m.Shipment.findAll({
      where: { orderId },
      include: [
        { model: this.m.DeliveryPartner, as: "partner" },
        { model: this.m.TrackingEvent, as: "events" },
      ],
      order: [
        ["id", "ASC"],
        [{ model: this.m.TrackingEvent, as: "events" }, "id", "ASC"],
      ],
    });
    return Promise.all(
      rows.map(async (s) => ({
        ...(await this.#dto(s)),
        events: s.events.map((e) => ({
          status: e.status,
          location: e.location,
          description: e.description,
          occurredAt: e.occurredAt,
        })),
      })),
    );
  }
  async search({ status, type, partnerId, q, page = 1, pageSize = 20 }) {
    const where = {};
    if (status) where.status = status;
    if (type) where.type = type;
    if (partnerId) where.partnerId = partnerId;
    if (q)
      where[Op.or] = [
        { trackingNumber: { [Op.like]: `%${q}%` } },
        { orderNumber: { [Op.like]: `%${q}%` } },
      ];
    const limit = Math.min(pageSize, 100);
    const { rows, count } = await this.m.Shipment.findAndCountAll({
      where,
      include: [{ model: this.m.DeliveryPartner, as: "partner" }],
      order: [["id", "DESC"]],
      limit,
      offset: (page - 1) * limit,
    });
    return {
      items: await Promise.all(rows.map((s) => this.#dto(s))),
      meta: {
        page,
        pageSize: limit,
        total: count,
        totalPages: Math.max(1, Math.ceil(count / limit)),
      },
    };
  }
  /** Inbound webhook from a delivery partner (authenticated by API key). */
  async partnerWebhook({ trackingNumber, status, location, description }) {
    const s = await this.m.Shipment.findOne({ where: { trackingNumber } });
    if (!s) throw new NotFoundError("Unknown tracking number");
    return this.updateStatus(s.id, status, { location, description });
  }
}
