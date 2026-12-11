/**
 * Inventory: warehouses, stock per variant+warehouse, reservations with TTL, movement ledger, transfers, low-stock alerts.
 * Concurrency: (1) a Redis distributed lock per variant serialises reservations across processes, (2) Sequelize OPTIMISTIC LOCKING (`version` column) detects a
 * concurrent write on the same stock row and the unit of work is retried, (3) a MySQL trigger refuses negative / over-reserved stock as a last line of defence.
 */
import { Op, QueryTypes } from "sequelize";
import { CrudService } from "../../core/CrudService.js";
import { BaseRepository } from "../../repositories/BaseRepository.js";
import { withLock } from "../../utils/lock.js";
import { retry } from "../../utils/resilience.js";
import {
  BusinessRuleError,
  NotFoundError,
  ForbiddenError,
} from "../../errors/AppError.js";
import { EVENTS } from "../../constants/index.js";
import { eventBus } from "../../events/eventBus.js";
import { isStaff } from "../../middleware/auth.js";
import { logger } from "../../config/logger.js";

const isOptimistic = (e) => e?.name === "SequelizeOptimisticLockError";
export class StockRepository extends BaseRepository {
  constructor(m) {
    super(m.inventory.Stock);
    this.m = m.inventory;
  }
}
export class WarehouseService extends CrudService {
  constructor({ warehouseRepo }) {
    super(warehouseRepo, {
      label: "Warehouse",
      searchFields: ["name", "code", "city"],
      sortable: ["name", "code", "priority"],
      defaultOrder: [["priority", "ASC"]],
    });
  }
}

export class InventoryService {
  constructor({ stockRepo, models, settingsService, productService }) {
    this.stocks = stockRepo;
    this.m = models.inventory;
    this.settings = settingsService;
    this.products = productService;
    this.sq = this.m.Stock.sequelize;
  }

  async assertCanManage(user, productId) {
    if (!user || isStaff(user)) return;
    const owner = await this.products.ownerOf(productId);
    if (owner !== user.id)
      throw new ForbiddenError(
        "You can only manage stock of your own products",
      );
  }
  #unit(fn) {
    return retry(() => this.sq.transaction(fn), {
      retries: 4,
      baseMs: 20,
      factor: 2,
      shouldRetry: isOptimistic,
      name: "stock unit of work",
    });
  } // optimistic-lock retry

  async #movement(
    t,
    stock,
    type,
    quantity,
    { referenceType, referenceId, note, actor } = {},
  ) {
    return this.m.StockMovement.create(
      {
        stockId: stock.id,
        variantId: stock.variantId,
        productId: stock.productId,
        warehouseId: stock.warehouseId,
        type,
        quantity,
        balanceAfter: stock.onHand,
        referenceType,
        referenceId: referenceId != null ? String(referenceId) : null,
        note,
        createdBy: actor?.id,
      },
      { transaction: t },
    );
  }
  async #afterChange(stock, { previousAvailable }) {
    const available = stock.onHand - stock.reserved;
    const threshold = stock.reorderLevel;
    if (available <= threshold && previousAvailable > threshold)
      eventBus.publish(EVENTS.STOCK_LOW, {
        variantId: stock.variantId,
        productId: stock.productId,
        warehouseId: stock.warehouseId,
        available,
        reorderLevel: threshold,
      });
    if (available > 0 && previousAvailable <= 0)
      eventBus.publish(EVENTS.STOCK_REPLENISHED, {
        variantId: stock.variantId,
        productId: stock.productId,
        warehouseId: stock.warehouseId,
        available,
      });
  }

  // ------------------------------------------------------------ stock in / adjust / transfer
  async receive({
    variantId,
    productId,
    warehouseId,
    quantity,
    note,
    actor,
    reference,
  }) {
    await this.assertCanManage(actor, productId);
    if (
      !(await this.m.Warehouse.findOne({
        where: { id: warehouseId, isActive: true },
      }))
    )
      throw new BusinessRuleError("Warehouse does not exist or is inactive");
    return this.#unit(async (t) => {
      let stock = await this.m.Stock.findOne({
        where: { variantId, warehouseId },
        transaction: t,
      });
      const reorderLevel = await this.settings.get("low_stock_threshold", 5);
      if (!stock)
        stock = await this.m.Stock.create(
          {
            variantId,
            productId,
            warehouseId,
            onHand: 0,
            reserved: 0,
            reorderLevel,
          },
          { transaction: t },
        );
      const prev = stock.onHand - stock.reserved;
      stock.onHand += quantity;
      await stock.save({ transaction: t });
      await this.#movement(t, stock, "receipt", quantity, {
        referenceType: reference ? "po" : "manual",
        referenceId: reference,
        note,
        actor,
      });
      await this.#afterChange(stock, { previousAvailable: prev });
      return this.#dto(stock);
    });
  }
  async adjust({ stockId, delta, setTo, reason, actor }) {
    const peek = await this.m.Stock.findByPk(stockId);
    if (!peek) throw new NotFoundError("Stock record not found");
    await this.assertCanManage(actor, peek.productId);
    return this.#unit(async (t) => {
      const stock = await this.m.Stock.findByPk(stockId, { transaction: t });
      const prev = stock.onHand - stock.reserved;
      const target = setTo !== undefined ? setTo : stock.onHand + delta;
      if (target < stock.reserved)
        throw new BusinessRuleError(
          `Cannot set on-hand below the ${stock.reserved} units already reserved`,
        );
      if (target < 0) throw new BusinessRuleError("Stock cannot be negative");
      const diff = target - stock.onHand;
      stock.onHand = target;
      await stock.save({ transaction: t });
      await this.#movement(t, stock, "adjustment", diff, {
        note: reason,
        actor,
      });
      await this.#afterChange(stock, { previousAvailable: prev });
      return this.#dto(stock);
    });
  }
  async setReorderLevel(stockId, level) {
    const s = await this.m.Stock.findByPk(stockId);
    if (!s) throw new NotFoundError("Stock record not found");
    await s.update({ reorderLevel: level });
    return this.#dto(s);
  }
  async transfer({
    variantId,
    fromWarehouseId,
    toWarehouseId,
    quantity,
    actor,
  }) {
    if (fromWarehouseId === toWarehouseId)
      throw new BusinessRuleError(
        "Source and destination warehouse must differ",
      );
    return withLock(`stock:variant:${variantId}`, () =>
      this.#unit(async (t) => {
        const from = await this.m.Stock.findOne({
          where: { variantId, warehouseId: fromWarehouseId },
          transaction: t,
        });
        if (!from)
          throw new BusinessRuleError("No stock in the source warehouse");
        await this.assertCanManage(actor, from.productId);
        if (from.onHand - from.reserved < quantity)
          throw new BusinessRuleError(
            `Only ${from.onHand - from.reserved} units are available to transfer`,
          );
        let to = await this.m.Stock.findOne({
          where: { variantId, warehouseId: toWarehouseId },
          transaction: t,
        });
        if (!to)
          to = await this.m.Stock.create(
            {
              variantId,
              productId: from.productId,
              warehouseId: toWarehouseId,
              onHand: 0,
              reserved: 0,
              reorderLevel: from.reorderLevel,
            },
            { transaction: t },
          );
        from.onHand -= quantity;
        to.onHand += quantity;
        await from.save({ transaction: t });
        await to.save({ transaction: t });
        await this.#movement(t, from, "transfer_out", -quantity, {
          referenceType: "transfer",
          referenceId: toWarehouseId,
          actor,
        });
        await this.#movement(t, to, "transfer_in", quantity, {
          referenceType: "transfer",
          referenceId: fromWarehouseId,
          actor,
        });
        return { from: this.#dto(from), to: this.#dto(to) };
      }),
    );
  }

  // ------------------------------------------------------------ reservation lifecycle (used by checkout)
  /** Reserves every line or none (one transaction). Allocation picks warehouses by priority, spreading over several when one is not enough. */
  async reserve(reference, items, { ttlMinutes } = {}) {
    const ttl =
      ttlMinutes ?? (await this.settings.get("reservation_ttl_minutes", 15));
    const expiresAt = new Date(Date.now() + ttl * 60000);
    const merged = new Map();
    for (const i of items)
      merged.set(i.variantId, {
        ...i,
        quantity: (merged.get(i.variantId)?.quantity ?? 0) + i.quantity,
      });
    const ordered = [...merged.values()].sort(
      (a, b) => a.variantId - b.variantId,
    ); // consistent lock order prevents deadlocks
    const locks = [];
    const release = async () => {
      for (const l of locks.reverse()) await l.release().catch(() => {});
    };
    try {
      const { acquireLock } = await import("../../utils/lock.js");
      for (const i of ordered) {
        const l = await acquireLock(`stock:variant:${i.variantId}`, {
          ttlMs: 15000,
          waitMs: 4000,
        });
        if (!l) throw new BusinessRuleError("Inventory is busy, please retry");
        locks.push(l);
      }
      return await this.#unit(async (t) => {
        const allocation = [];
        const changed = [];
        for (const i of ordered) {
          const rows = await this.m.Stock.findAll({
            where: { variantId: i.variantId },
            include: [
              {
                model: this.m.Warehouse,
                as: "warehouse",
                where: { isActive: true },
              },
            ],
            transaction: t,
            order: [
              [{ model: this.m.Warehouse, as: "warehouse" }, "priority", "ASC"],
            ],
          });
          const total = rows.reduce((s, r) => s + (r.onHand - r.reserved), 0);
          if (total < i.quantity)
            throw new BusinessRuleError(
              `Insufficient stock for ${i.label ?? `variant ${i.variantId}`}: requested ${i.quantity}, available ${Math.max(total, 0)}`,
              {
                variantId: i.variantId,
                requested: i.quantity,
                available: Math.max(total, 0),
              },
            );
          let need = i.quantity;
          for (const s of rows.sort(
            (a, b) =>
              b.onHand - b.reserved - (a.onHand - a.reserved) ||
              a.warehouse.priority - b.warehouse.priority,
          )) {
            if (need <= 0) break;
            const take = Math.min(need, s.onHand - s.reserved);
            if (take <= 0) continue;
            const prev = s.onHand - s.reserved;
            s.reserved += take;
            await s.save({ transaction: t });
            need -= take;
            changed.push([s, prev]);
            await this.m.StockReservation.create(
              {
                reference,
                variantId: i.variantId,
                productId: s.productId,
                warehouseId: s.warehouseId,
                quantity: take,
                expiresAt,
              },
              { transaction: t },
            );
            await this.#movement(t, s, "reservation", -take, {
              referenceType: "order",
              referenceId: reference,
            });
            allocation.push({
              variantId: i.variantId,
              warehouseId: s.warehouseId,
              quantity: take,
            });
          }
        }
        for (const [s, prev] of changed)
          await this.#afterChange(s, { previousAvailable: prev });
        return { reference, expiresAt, allocation };
      });
    } finally {
      await release();
    }
  }
  async commit(reference) {
    return this.#unit(async (t) => {
      const res = await this.m.StockReservation.findAll({
        where: { reference, status: "active" },
        transaction: t,
      });
      if (!res.length) return { committed: 0 };
      for (const r of res) {
        const s = await this.m.Stock.findOne({
          where: { variantId: r.variantId, warehouseId: r.warehouseId },
          transaction: t,
        });
        s.onHand -= r.quantity;
        s.reserved -= r.quantity;
        await s.save({ transaction: t });
        await this.#movement(t, s, "sale", -r.quantity, {
          referenceType: "order",
          referenceId: reference,
        });
        await r.update({ status: "committed" }, { transaction: t });
      }
      return { committed: res.length };
    });
  }
  async release(reference, note = "released") {
    return this.#unit(async (t) => {
      const res = await this.m.StockReservation.findAll({
        where: { reference, status: "active" },
        transaction: t,
      });
      if (!res.length) return { released: 0 };
      for (const r of res) {
        const s = await this.m.Stock.findOne({
          where: { variantId: r.variantId, warehouseId: r.warehouseId },
          transaction: t,
        });
        const prev = s.onHand - s.reserved;
        s.reserved = Math.max(0, s.reserved - r.quantity);
        await s.save({ transaction: t });
        await this.#movement(t, s, "release", r.quantity, {
          referenceType: "order",
          referenceId: reference,
          note,
        });
        await r.update({ status: "released" }, { transaction: t });
        await this.#afterChange(s, { previousAvailable: prev });
      }
      return { released: res.length };
    });
  }
  /** After a returned item is received back: stock goes back into the warehouse it was shipped from. */
  async restock({ variantId, productId, warehouseId, quantity, reference }) {
    return this.#unit(async (t) => {
      let s =
        warehouseId &&
        (await this.m.Stock.findOne({
          where: { variantId, warehouseId },
          transaction: t,
        }));
      if (!s)
        s = await this.m.Stock.findOne({
          where: { variantId },
          order: [["onHand", "DESC"]],
          transaction: t,
        });
      if (!s) {
        const wh = await this.m.Warehouse.findOne({
          order: [["priority", "ASC"]],
          transaction: t,
        });
        s = await this.m.Stock.create(
          {
            variantId,
            productId,
            warehouseId: wh.id,
            onHand: 0,
            reserved: 0,
            reorderLevel: 5,
          },
          { transaction: t },
        );
      }
      const prev = s.onHand - s.reserved;
      s.onHand += quantity;
      await s.save({ transaction: t });
      await this.#movement(t, s, "return", quantity, {
        referenceType: "return",
        referenceId: reference,
      });
      await this.#afterChange(s, { previousAvailable: prev });
      return this.#dto(s);
    });
  }
  /** Scheduled job body: a stored procedure releases every expired reservation atomically. */
  async expireReservations() {
    return this.sq.transaction(async (t) => {
      await this.sq.query("CALL sp_release_expired_reservations(@released)", {
        transaction: t,
      });
      const [row] = await this.sq.query("SELECT @released AS released", {
        type: QueryTypes.SELECT,
        transaction: t,
      });
      return Number(row?.released ?? 0);
    });
  } // one connection so the OUT variable is readable

  // ------------------------------------------------------------ queries
  async availabilityByVariant(variantIds) {
    if (!variantIds?.length) return new Map();
    const rows = await this.sq.query(
      "SELECT s.variant_id, SUM(s.on_hand - s.reserved) AS available FROM stocks s JOIN warehouses w ON w.id = s.warehouse_id AND w.is_active = 1 WHERE s.variant_id IN (:ids) GROUP BY s.variant_id",
      { replacements: { ids: variantIds }, type: QueryTypes.SELECT },
    );
    return new Map(
      rows.map((r) => [r.variant_id, Math.max(Number(r.available), 0)]),
    );
  }
  async productIdsInStock(productIds) {
    if (!productIds.length) return new Set();
    const rows = await this.sq.query(
      "SELECT DISTINCT s.product_id FROM stocks s JOIN warehouses w ON w.id = s.warehouse_id AND w.is_active = 1 WHERE s.product_id IN (:ids) AND s.on_hand - s.reserved > 0",
      { replacements: { ids: productIds }, type: QueryTypes.SELECT },
    );
    return new Set(rows.map((r) => r.product_id));
  }
  async #dto(s) {
    return {
      id: s.id,
      variantId: s.variantId,
      productId: s.productId,
      warehouseId: s.warehouseId,
      onHand: s.onHand,
      reserved: s.reserved,
      available: s.onHand - s.reserved,
      reorderLevel: s.reorderLevel,
      version: s.version,
    };
  }
  async listStocks(
    { productId, variantId, warehouseId, lowOnly, page = 1, pageSize = 50 },
    user,
  ) {
    const where = [];
    const rep = { limit: pageSize, offset: (page - 1) * pageSize };
    for (const [k, col, v] of [
      ["productId", "product_id", productId],
      ["variantId", "variant_id", variantId],
      ["warehouseId", "warehouse_id", warehouseId],
    ])
      if (v) {
        where.push(`${col} = :${k}`);
        rep[k] = v;
      }
    if (user && !isStaff(user)) {
      const mine = await this.products.idsOwnedBy(user.id);
      if (!mine.length)
        return { items: [], meta: { page, pageSize, total: 0, totalPages: 1 } };
      where.push("product_id IN (:mine)");
      rep.mine = mine;
    }
    const view = lowOnly ? "v_low_stock" : "v_stock_levels";
    const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const items = await this.sq.query(
      `SELECT * FROM ${view} ${w} ORDER BY available ASC, stock_id LIMIT :limit OFFSET :offset`,
      { replacements: rep, type: QueryTypes.SELECT },
    );
    const [{ c }] = await this.sq.query(
      `SELECT COUNT(*) AS c FROM ${view} ${w}`,
      { replacements: rep, type: QueryTypes.SELECT },
    );
    const names = await this.products.names([
      ...new Set(items.map((i) => i.product_id)),
    ]);
    return {
      items: items.map((i) => ({
        stockId: i.stock_id,
        variantId: i.variant_id,
        productId: i.product_id,
        productName: names.get(i.product_id)?.name,
        warehouse: {
          id: i.warehouse_id,
          code: i.warehouse_code,
          name: i.warehouse_name,
        },
        onHand: Number(i.on_hand),
        reserved: Number(i.reserved),
        available: Number(i.available),
        reorderLevel: i.reorder_level,
      })),
      meta: {
        page,
        pageSize,
        total: Number(c),
        totalPages: Math.max(1, Math.ceil(Number(c) / pageSize)),
      },
    };
  }
  async movements({
    variantId,
    warehouseId,
    type,
    referenceId,
    from,
    to,
    page = 1,
    pageSize = 50,
  }) {
    const where = {};
    if (variantId) where.variantId = variantId;
    if (warehouseId) where.warehouseId = warehouseId;
    if (type) where.type = type;
    if (referenceId) where.referenceId = String(referenceId);
    if (from || to)
      where.createdAt = {
        ...(from ? { [Op.gte]: new Date(from) } : {}),
        ...(to ? { [Op.lte]: new Date(to) } : {}),
      };
    const r = await new BaseRepository(this.m.StockMovement).paginate({
      where,
      order: [["id", "DESC"]],
      page,
      pageSize,
    });
    return { items: r.items.map((x) => x.toJSON()), meta: r.meta };
  }
  async lowStock() {
    return this.listStocks({ lowOnly: true, pageSize: 100 });
  }
  async report() {
    const [totals] = await this.sq.query(
      "SELECT COUNT(DISTINCT variant_id) AS variants, COALESCE(SUM(on_hand),0) AS units, COALESCE(SUM(reserved),0) AS reserved FROM stocks",
      { type: QueryTypes.SELECT },
    );
    const [{ low }] = await this.sq.query(
      "SELECT COUNT(*) AS low FROM v_low_stock",
      { type: QueryTypes.SELECT },
    );
    const [{ soldout }] = await this.sq.query(
      "SELECT COUNT(*) AS soldout FROM v_stock_levels WHERE available <= 0",
      { type: QueryTypes.SELECT },
    );
    const byWh = await this.sq.query(
      "SELECT warehouse_code, warehouse_name, SUM(on_hand) AS units, SUM(reserved) AS reserved, COUNT(*) AS skus FROM v_stock_levels GROUP BY warehouse_code, warehouse_name ORDER BY warehouse_code",
      { type: QueryTypes.SELECT },
    );
    return {
      variantsTracked: Number(totals.variants),
      unitsOnHand: Number(totals.units),
      unitsReserved: Number(totals.reserved),
      lowStockCount: Number(low),
      outOfStockCount: Number(soldout),
      warehouses: byWh.map((w) => ({
        code: w.warehouse_code,
        name: w.warehouse_name,
        units: Number(w.units),
        reserved: Number(w.reserved),
        skus: Number(w.skus),
      })),
    };
  }
}
