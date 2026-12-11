/**
 * Shopping cart: guest carts (X-Cart-Token) and registered carts in ecommerce_gpt_cart_db, merge on login, live repricing from the catalogue,
 * stock validation through the Inventory service, coupon / tax / shipping estimates, Redis-cached priced view, expiry.
 */
import { Op } from "sequelize";
import { redis } from "../../config/redis.js";
import { config } from "../../config/environment.js";
import { randomToken } from "../../utils/crypto.js";
import { round2 } from "../../utils/money.js";
import { allocateDiscount } from "../../core/pricingMath.js";
import {
  BusinessRuleError,
  NotFoundError,
  BadRequestError,
} from "../../errors/AppError.js";
import { eventBus } from "../../events/eventBus.js";

const MAX_QTY_PER_LINE = 20;
export class CartService {
  constructor({
    models,
    productService,
    inventoryService,
    couponService,
    taxService,
    shippingService,
    settingsService,
  }) {
    this.m = models.cart;
    this.products = productService;
    this.inventory = inventoryService;
    this.coupons = couponService;
    this.tax = taxService;
    this.shipping = shippingService;
    this.settings = settingsService;
  }
  async #expiry(isGuest) {
    const mins = await this.settings.get(
      isGuest ? "guest_cart_expiry_minutes" : "cart_expiry_minutes",
      10080,
    );
    return new Date(Date.now() + mins * 60000);
  }
  async #cacheDrop(cartId) {
    if (config.redis.enabled)
      await redis()
        .del(`cart:view:${cartId}`)
        .catch(() => {});
  }

  /** Finds (or creates) the active cart of a user or guest. */
  async resolve({ user, guestToken }, { create = true } = {}) {
    if (user) {
      let c = await this.m.Cart.findOne({
        where: { userId: user.id, status: "active" },
        order: [["id", "DESC"]],
      });
      if (!c && create)
        c = await this.m.Cart.create({
          userId: user.id,
          expiresAt: await this.#expiry(false),
        });
      return c;
    }
    if (guestToken) {
      const c = await this.m.Cart.findOne({
        where: { guestToken, status: "active" },
      });
      if (c) return c;
    }
    if (!create) return null;
    return this.m.Cart.create({
      guestToken: randomToken(24),
      expiresAt: await this.#expiry(true),
    });
  }
  async #touch(cart) {
    await cart.update({ expiresAt: await this.#expiry(!cart.userId) });
    await this.#cacheDrop(cart.id);
  }

  async view(ctx) {
    return this.#present(await this.resolve(ctx));
  }
  async #present(cart) {
    const key = `cart:view:${cart.id}`;
    if (config.redis.enabled) {
      try {
        const hit = await redis().get(key);
        if (hit)
          return {
            ...JSON.parse(hit),
            ...(cart.guestToken ? { token: cart.guestToken } : {}),
          };
      } catch {
        /* fall through */
      }
    }
    const v = await this.#price(cart);
    if (config.redis.enabled)
      redis()
        .set(key, JSON.stringify(v), "EX", 60)
        .catch(() => {});
    return { ...v, ...(cart.guestToken ? { token: cart.guestToken } : {}) };
  }

  async addItem(ctx, { variantId, quantity }) {
    const info = (await this.products.pricingInfo([variantId])).get(variantId);
    if (!info || !info.isSellable)
      throw new BusinessRuleError("This product is not available");
    const cart = await this.resolve(ctx);
    const existing = await this.m.CartItem.findOne({
      where: { cartId: cart.id, variantId },
    });
    const newQty = (existing?.quantity ?? 0) + quantity;
    if (newQty > MAX_QTY_PER_LINE)
      throw new BusinessRuleError(
        `You can add at most ${MAX_QTY_PER_LINE} units of one item`,
      );
    if (
      !existing &&
      (await this.m.CartItem.count({ where: { cartId: cart.id } })) >=
        (await this.settings.get("max_cart_items", 50))
    )
      throw new BusinessRuleError("Your cart is full");
    const available =
      (await this.inventory.availabilityByVariant([variantId])).get(
        variantId,
      ) ?? 0;
    if (newQty > available)
      throw new BusinessRuleError(
        available > 0
          ? `Only ${available} unit(s) available`
          : "This item is out of stock",
        { available },
      );
    if (existing)
      await existing.update({
        quantity: newQty,
        unitPriceSnapshot: info.unitPrice,
      });
    else
      await this.m.CartItem.create({
        cartId: cart.id,
        productId: info.productId,
        variantId,
        quantity,
        unitPriceSnapshot: info.unitPrice,
      });
    await this.#touch(cart);
    eventBus.publish("cart.item_added", {
      productId: info.productId,
      variantId,
      quantity,
      userId: ctx.user?.id,
    });
    return this.#present(cart);
  }
  async updateItem(ctx, itemId, quantity) {
    const cart = await this.resolve(ctx, { create: false });
    const item =
      cart &&
      (await this.m.CartItem.findOne({
        where: { id: itemId, cartId: cart.id },
      }));
    if (!item) throw new NotFoundError("Cart item not found");
    if (quantity === 0) await item.destroy();
    else {
      if (quantity > MAX_QTY_PER_LINE)
        throw new BusinessRuleError(
          `You can add at most ${MAX_QTY_PER_LINE} units of one item`,
        );
      const available =
        (await this.inventory.availabilityByVariant([item.variantId])).get(
          item.variantId,
        ) ?? 0;
      if (quantity > available)
        throw new BusinessRuleError(`Only ${available} unit(s) available`, {
          available,
        });
      await item.update({ quantity });
    }
    await this.#touch(cart);
    return this.#present(cart);
  }
  async removeItem(ctx, itemId) {
    return this.updateItem(ctx, itemId, 0);
  }
  async clear(ctx) {
    const cart = await this.resolve(ctx);
    await this.m.CartItem.destroy({ where: { cartId: cart.id } });
    await cart.update({ couponCode: null });
    await this.#touch(cart);
    return this.#present(cart);
  }
  async applyCoupon(ctx, code) {
    const cart = await this.resolve(ctx);
    const priced = await this.#price(cart, { skipCoupon: true });
    if (!priced.items.length) throw new BusinessRuleError("Your cart is empty");
    await this.coupons.validate({
      code,
      userId: ctx.user?.id,
      subtotal: priced.summary.subtotal,
      lines: priced.items.map((i) => ({
        categoryId: i.categoryId,
        lineTotal: i.lineTotal,
      })),
    });
    await cart.update({ couponCode: code.toUpperCase() });
    await this.#touch(cart);
    return this.#present(cart);
  }
  async removeCoupon(ctx) {
    const cart = await this.resolve(ctx);
    await cart.update({ couponCode: null });
    await this.#touch(cart);
    return this.#present(cart);
  }

  async mergeGuestCart(userId, guestToken) {
    const guest = await this.m.Cart.findOne({
      where: { guestToken, status: "active" },
      include: [{ model: this.m.CartItem, as: "items" }],
    });
    if (!guest || guest.userId) return { merged: 0 };
    let mine = await this.m.Cart.findOne({
      where: { userId, status: "active" },
    });
    let merged = 0;
    if (!mine) {
      await guest.update({
        userId,
        guestToken: null,
        expiresAt: await this.#expiry(false),
      });
      await this.#cacheDrop(guest.id);
      return { merged: guest.items.length };
    }
    for (const gi of guest.items) {
      const ex = await this.m.CartItem.findOne({
        where: { cartId: mine.id, variantId: gi.variantId },
      });
      if (ex)
        await ex.update({
          quantity: Math.min(ex.quantity + gi.quantity, MAX_QTY_PER_LINE),
        });
      else
        await this.m.CartItem.create({
          cartId: mine.id,
          productId: gi.productId,
          variantId: gi.variantId,
          quantity: gi.quantity,
          unitPriceSnapshot: gi.unitPriceSnapshot,
        });
      merged++;
    }
    await guest.update({ status: "merged" });
    await this.#touch(mine);
    await this.#cacheDrop(guest.id);
    return { merged };
  }
  async markConverted(cartId) {
    await this.m.Cart.update(
      { status: "converted" },
      { where: { id: cartId } },
    );
    await this.#cacheDrop(cartId);
  }
  async expireStale() {
    const [n] = await this.m.Cart.update(
      { status: "expired" },
      { where: { status: "active", expiresAt: { [Op.lt]: new Date() } } },
    );
    return n;
  }

  /** Strict snapshot for checkout: throws when a line is unavailable. Returns the cart row too so the order can mark it converted. */
  async checkoutSnapshot(user) {
    const cart = await this.resolve({ user }, { create: false });
    if (!cart) throw new BusinessRuleError("Your cart is empty");
    const priced = await this.#price(cart);
    if (!priced.items.length) throw new BusinessRuleError("Your cart is empty");
    const bad = priced.items.filter((i) =>
      i.warnings.some((w) =>
        ["unavailable", "insufficient_stock", "out_of_stock"].includes(w.code),
      ),
    );
    if (bad.length)
      throw new BusinessRuleError(
        "Some items in your cart are no longer available in the requested quantity",
        bad.map((b) => ({ itemId: b.id, name: b.name, warnings: b.warnings })),
      );
    return { cart, priced };
  }

  // ---------------------------------------------------------------- pricing
  async #price(cart, { skipCoupon = false } = {}) {
    const rows = await this.m.CartItem.findAll({
      where: { cartId: cart.id },
      order: [["id", "ASC"]],
    });
    const ids = rows.map((r) => r.variantId);
    const [info, avail] = await Promise.all([
      this.products.pricingInfo(ids),
      this.inventory.availabilityByVariant(ids),
    ]);
    const items = rows.map((r) => {
      const p = info.get(r.variantId);
      const warnings = [];
      const available = avail.get(r.variantId) ?? 0;
      if (!p || !p.isSellable)
        warnings.push({
          code: "unavailable",
          message: "This item is no longer available",
        });
      else {
        if (available <= 0)
          warnings.push({ code: "out_of_stock", message: "Out of stock" });
        else if (r.quantity > available)
          warnings.push({
            code: "insufficient_stock",
            message: `Only ${available} left`,
          });
        if (
          Number(r.unitPriceSnapshot) !== p.unitPrice &&
          Number(r.unitPriceSnapshot) > 0
        )
          warnings.push({
            code: "price_changed",
            message: `Price changed from ${r.unitPriceSnapshot} to ${p.unitPrice}`,
            from: Number(r.unitPriceSnapshot),
            to: p.unitPrice,
          });
      }
      const unitPrice = p?.unitPrice ?? Number(r.unitPriceSnapshot);
      return {
        id: r.id,
        productId: r.productId,
        variantId: r.variantId,
        sellerId: p?.sellerId ?? null,
        categoryId: p?.categoryId,
        sku: p?.sku,
        name: p?.name ?? "Unavailable item",
        variantName: p?.variantName,
        attributes: p?.attributes ?? {},
        imageUrl: p?.imageUrl,
        quantity: r.quantity,
        unitPrice,
        listPrice: p?.listPrice ?? unitPrice,
        lineTotal: round2(unitPrice * r.quantity),
        taxRate: p?.taxRate ?? 0,
        weightKg: p?.weightKg ?? 0.5,
        available,
        inStock: available > 0,
        warnings,
      };
    });
    const sellable = items.filter(
      (i) => !i.warnings.some((w) => w.code === "unavailable"),
    );
    const subtotal = round2(sellable.reduce((s, i) => s + i.lineTotal, 0));
    let discount = 0;
    let coupon = null;
    let couponError = null;
    if (!skipCoupon && cart.couponCode && subtotal > 0) {
      try {
        const v = await this.coupons.validate({
          code: cart.couponCode,
          userId: cart.userId,
          subtotal,
          lines: sellable.map((i) => ({
            categoryId: i.categoryId,
            lineTotal: i.lineTotal,
          })),
        });
        discount = v.discount;
        coupon = {
          code: v.code,
          discount: v.discount,
          description: v.description,
        };
      } catch (e) {
        couponError = e.message;
      }
    }
    const shares = allocateDiscount(sellable, discount);
    const home = await this.tax.homeState();
    let tax = 0;
    sellable.forEach((l, i) => {
      l.discountShare = shares[i];
      l.taxAmount = this.tax.split({
        taxable: l.lineTotal - shares[i],
        rate: l.taxRate,
        sellerState: home,
        shipToState: home,
      }).total;
      tax += l.taxAmount;
    });
    const weight = sellable.reduce((s, i) => s + i.weightKg * i.quantity, 0);
    const shipping =
      subtotal > 0
        ? await this.shipping.estimate({
            weightKg: weight,
            orderValue: round2(subtotal - discount),
          })
        : { fee: 0, free: false };
    return {
      id: cart.id,
      status: cart.status,
      couponCode: cart.couponCode,
      couponError,
      expiresAt: cart.expiresAt,
      items,
      summary: {
        itemCount: items.reduce((s, i) => s + i.quantity, 0),
        lineCount: items.length,
        subtotal,
        discount,
        taxEstimate: round2(tax),
        shippingEstimate: shipping.fee,
        freeShipping: shipping.free,
        total: round2(subtotal - discount + tax + shipping.fee),
        coupon,
        hasIssues: items.some((i) =>
          i.warnings.some((w) => w.code !== "price_changed"),
        ),
      },
    };
  }
}
