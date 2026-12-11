/** Wishlists: multiple lists per user, share by token, move to cart, price-drop and back-in-stock notifications (event/job driven). */
import { Op } from "sequelize";
import { randomToken } from "../../utils/crypto.js";
import { round2 } from "../../utils/money.js";
import {
  BusinessRuleError,
  NotFoundError,
  ConflictError,
} from "../../errors/AppError.js";
import { EVENTS } from "../../constants/index.js";
import { eventBus } from "../../events/eventBus.js";

export class WishlistService {
  constructor({ models, productService, inventoryService, cartService }) {
    this.m = models.wishlist;
    this.products = productService;
    this.inventory = inventoryService;
    this.cart = cartService;
  }
  async #own(userId, id) {
    const w = await this.m.Wishlist.findOne({ where: { id, userId } });
    if (!w) throw new NotFoundError("Wishlist not found");
    return w;
  }
  async #default(userId) {
    let w = await this.m.Wishlist.findOne({
      where: { userId, isDefault: true },
    });
    if (!w)
      w = await this.m.Wishlist.create({
        userId,
        name: "My Wishlist",
        isDefault: true,
      });
    return w;
  }

  async lists(userId) {
    await this.#default(userId);
    const ws = await this.m.Wishlist.findAll({
      where: { userId },
      order: [
        ["isDefault", "DESC"],
        ["id", "ASC"],
      ],
    });
    const counts = await Promise.all(
      ws.map((w) => this.m.WishlistItem.count({ where: { wishlistId: w.id } })),
    );
    return ws.map((w, i) => ({
      id: w.id,
      name: w.name,
      isDefault: w.isDefault,
      isPublic: w.isPublic,
      shareToken: w.isPublic ? w.shareToken : null,
      itemCount: counts[i],
    }));
  }
  async create(userId, name) {
    if ((await this.m.Wishlist.count({ where: { userId } })) >= 10)
      throw new BusinessRuleError("You can have at most 10 wishlists");
    if (await this.m.Wishlist.findOne({ where: { userId, name } }))
      throw new ConflictError("A wishlist with this name already exists");
    const w = await this.m.Wishlist.create({ userId, name });
    return {
      id: w.id,
      name: w.name,
      isDefault: false,
      isPublic: false,
      itemCount: 0,
    };
  }
  async rename(userId, id, name) {
    const w = await this.#own(userId, id);
    await w.update({ name });
    return { id: w.id, name };
  }
  async remove(userId, id) {
    const w = await this.#own(userId, id);
    if (w.isDefault)
      throw new BusinessRuleError("The default wishlist cannot be deleted");
    await w.destroy();
  }
  async share(userId, id, enable) {
    const w = await this.#own(userId, id);
    await w.update({
      isPublic: enable,
      shareToken: enable ? (w.shareToken ?? randomToken(18)) : w.shareToken,
    });
    return {
      id: w.id,
      isPublic: w.isPublic,
      shareToken: enable ? w.shareToken : null,
      sharePath: enable ? `/api/v1/wishlists/shared/${w.shareToken}` : null,
    };
  }

  async #items(w) {
    const rows = await this.m.WishlistItem.findAll({
      where: { wishlistId: w.id },
      order: [["id", "DESC"]],
    });
    const sums = await this.products.summaryMap(rows.map((r) => r.productId));
    const variantIds = rows.map((r) => r.variantId).filter(Boolean);
    const avail = await this.inventory.availabilityByVariant(variantIds);
    const inStock = await this.inventory.productIdsInStock(
      rows.map((r) => r.productId),
    );
    return rows.map((r) => {
      const p = sums.get(r.productId);
      const price = p?.price ?? null;
      return {
        id: r.id,
        productId: r.productId,
        variantId: r.variantId,
        product: p ?? null,
        priceAtAdd: Number(r.priceAtAdd),
        currentPrice: price,
        priceDropped: price != null && price < Number(r.priceAtAdd),
        targetPrice: r.targetPrice && Number(r.targetPrice),
        notifyPriceDrop: r.notifyPriceDrop,
        notifyBackInStock: r.notifyBackInStock,
        inStock: r.variantId
          ? (avail.get(r.variantId) ?? 0) > 0
          : inStock.has(r.productId),
        addedAt: r.createdAt,
      };
    });
  }
  async get(userId, id) {
    const w = id ? await this.#own(userId, id) : await this.#default(userId);
    return {
      id: w.id,
      name: w.name,
      isDefault: w.isDefault,
      isPublic: w.isPublic,
      items: await this.#items(w),
    };
  }
  async shared(token) {
    const w = await this.m.Wishlist.findOne({
      where: { shareToken: token, isPublic: true },
    });
    if (!w) throw new NotFoundError("This wishlist is not shared");
    return {
      name: w.name,
      items: (await this.#items(w)).map(
        ({ product, productId, inStock, currentPrice }) => ({
          productId,
          product,
          inStock,
          currentPrice,
        }),
      ),
    };
  }

  async add(
    userId,
    {
      wishlistId,
      productId,
      variantId,
      targetPrice,
      notifyPriceDrop,
      notifyBackInStock,
    },
  ) {
    const w = wishlistId
      ? await this.#own(userId, wishlistId)
      : await this.#default(userId);
    const sum = (await this.products.summaryMap([productId])).get(productId);
    if (!sum) throw new NotFoundError("Product not found");
    if (
      await this.m.WishlistItem.findOne({
        where: { wishlistId: w.id, productId, variantId: variantId ?? null },
      })
    )
      throw new ConflictError("Already in this wishlist");
    const item = await this.m.WishlistItem.create({
      wishlistId: w.id,
      productId,
      variantId: variantId ?? null,
      priceAtAdd: sum.price,
      targetPrice,
      ...(notifyPriceDrop !== undefined ? { notifyPriceDrop } : {}),
      ...(notifyBackInStock !== undefined ? { notifyBackInStock } : {}),
    });
    return { id: item.id, wishlistId: w.id, productId };
  }
  async updateItem(userId, itemId, patch) {
    const it = await this.#item(userId, itemId);
    await it.update(patch);
    return { id: it.id };
  }
  async #item(userId, itemId) {
    const it = await this.m.WishlistItem.findByPk(itemId, {
      include: [{ model: this.m.Wishlist, where: { userId }, required: true }],
    });
    if (!it) throw new NotFoundError("Wishlist item not found");
    return it;
  }
  async removeItem(userId, itemId) {
    (await this.#item(userId, itemId)).destroy();
  }
  async moveToCart(user, itemId, quantity = 1) {
    const it = await this.#item(user.id, itemId);
    let variantId = it.variantId;
    if (!variantId) {
      const v = await this.products.defaultVariantId(it.productId);
      if (!v) throw new BusinessRuleError("This product is unavailable");
      variantId = v;
    }
    const cart = await this.cart.addItem({ user }, { variantId, quantity });
    await it.destroy();
    return cart;
  }
  async #notify(item, kind, data) {
    eventBus.publish(EVENTS.NOTIFY, {
      template: kind,
      userId: item.userId,
      data,
    });
  }
  /** Job body: compare every tracked item with the live price / stock and notify (once per price level). */
  async scanAlerts() {
    const items = await this.m.WishlistItem.findAll({
      include: [
        { model: this.m.Wishlist, attributes: ["userId"], required: true },
      ],
    });
    if (!items.length) return { priceDrops: 0, backInStock: 0 };
    const sums = await this.products.summaryMap([
      ...new Set(items.map((i) => i.productId)),
    ]);
    const inStock = await this.inventory.productIdsInStock([...sums.keys()]);
    let drops = 0;
    let back = 0;
    for (const it of items) {
      const p = sums.get(it.productId);
      if (!p) continue;
      const userId = it.Wishlist.userId;
      if (
        it.notifyPriceDrop &&
        p.price < Number(it.priceAtAdd) &&
        (it.lastNotifiedPrice == null ||
          p.price < Number(it.lastNotifiedPrice)) &&
        (it.targetPrice == null || p.price <= Number(it.targetPrice))
      ) {
        await it.update({
          lastNotifiedPrice: p.price,
          lastNotifiedAt: new Date(),
        });
        await this.#notify({ userId }, "wishlist_price_drop", {
          productName: p.name,
          slug: p.slug,
          oldPrice: Number(it.priceAtAdd),
          newPrice: p.price,
          savedPercent: round2(
            ((Number(it.priceAtAdd) - p.price) / Number(it.priceAtAdd)) * 100,
          ),
        });
        drops++;
      }
      if (
        it.notifyBackInStock &&
        it.wasOutOfStock &&
        inStock.has(it.productId)
      ) {
        /* handled by event below */
      }
    }
    void back;
    return { priceDrops: drops, backInStock: back };
  }
  /** Event handler: stock came back -> notify wishlists holding that product. */
  async onBackInStock({ productId }) {
    const items = await this.m.WishlistItem.findAll({
      where: { productId, notifyBackInStock: true },
      include: [
        { model: this.m.Wishlist, attributes: ["userId"], required: true },
      ],
    });
    if (!items.length) return 0;
    const p = (await this.products.summaryMap([productId])).get(productId);
    if (!p) return 0;
    const seen = new Set();
    for (const it of items) {
      const u = it.Wishlist.userId;
      if (seen.has(u)) continue;
      seen.add(u);
      await this.#notify({ userId: u }, "wishlist_back_in_stock", {
        productName: p.name,
        slug: p.slug,
        price: p.price,
      });
    }
    return seen.size;
  }
}
