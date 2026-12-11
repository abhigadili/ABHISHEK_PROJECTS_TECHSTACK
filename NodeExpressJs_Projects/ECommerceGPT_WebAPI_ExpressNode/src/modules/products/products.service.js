/** Product catalogue: CRUD with variants / images / specifications, search + filter + sort + pagination, featured / trending / related, internal pricing interface for cart & orders. */
import { Op, literal } from "sequelize";
import crypto from "node:crypto";
import { BaseRepository } from "../../repositories/BaseRepository.js";
import { uniqueSlug } from "../../utils/slug.js";
import { cached, invalidate } from "../../utils/cache.js";
import { round2 } from "../../utils/money.js";
import { csv } from "../../utils/pagination.js";
import {
  ConflictError,
  ForbiddenError,
  BusinessRuleError,
  NotFoundError,
} from "../../errors/AppError.js";
import { hasRole, isStaff } from "../../middleware/auth.js";
import { ROLES, EVENTS } from "../../constants/index.js";
import { eventBus } from "../../events/eventBus.js";

const SORTS = {
  newest: [["createdAt", "DESC"]],
  oldest: [["createdAt", "ASC"]],
  price_asc: [["basePrice", "ASC"]],
  price_desc: [["basePrice", "DESC"]],
  rating: [
    ["ratingAvg", "DESC"],
    ["ratingCount", "DESC"],
  ],
  popularity: [
    ["salesCount", "DESC"],
    ["viewCount", "DESC"],
  ],
  name: [["name", "ASC"]],
};

export class ProductRepository extends BaseRepository {
  constructor(m) {
    super(m.catalog.Product);
    this.m = m.catalog;
  }
  summaryInclude() {
    return [
      { model: this.m.Brand, as: "brand", attributes: ["id", "name", "slug"] },
      {
        model: this.m.Category,
        as: "category",
        attributes: ["id", "name", "slug"],
      },
      {
        model: this.m.ProductImage,
        as: "images",
        attributes: ["id", "url", "alt", "isPrimary", "sortOrder"],
        separate: true,
        order: [
          ["isPrimary", "DESC"],
          ["sortOrder", "ASC"],
        ],
        limit: 3,
      },
    ];
  }
  detailInclude() {
    return [
      { model: this.m.Brand, as: "brand" },
      { model: this.m.Category, as: "category" },
      {
        model: this.m.ProductVariant,
        as: "variants",
        separate: true,
        order: [["id", "ASC"]],
      },
      {
        model: this.m.ProductImage,
        as: "images",
        separate: true,
        order: [
          ["isPrimary", "DESC"],
          ["sortOrder", "ASC"],
        ],
      },
      {
        model: this.m.ProductSpecification,
        as: "specifications",
        separate: true,
        order: [
          ["group", "ASC"],
          ["sortOrder", "ASC"],
        ],
      },
    ];
  }
}

export class ProductService {
  constructor({
    productRepo,
    models,
    categoryService,
    pricingService,
    inventoryService,
    taxService,
    storage,
    auditService,
  }) {
    this.repo = productRepo;
    this.m = models.catalog;
    this.categories = categoryService;
    this.pricing = pricingService;
    this.inventory = inventoryService;
    this.tax = taxService;
    this.storage = storage;
    this.audit = auditService;
  }

  // ------------------------------------------------------------------ DTOs
  async #summaries(rows) {
    const discounts = await this.pricing.forProducts(rows);
    return rows.map((p) => {
      const d = discounts.get(p.id);
      const price = d ? d.price : Number(p.basePrice);
      const img = p.images?.[0];
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        shortDescription: p.shortDescription,
        price,
        originalPrice:
          Number(p.compareAtPrice ?? p.basePrice) > price
            ? Number(p.compareAtPrice ?? p.basePrice)
            : Number(p.basePrice),
        discountPercent: d?.percent ?? 0,
        currency: p.currency,
        rating: Number(p.ratingAvg),
        ratingCount: p.ratingCount,
        isFeatured: p.isFeatured,
        status: p.status,
        brand: p.brand,
        category: p.category,
        image: img?.url ?? null,
        sellerId: p.sellerId,
        taxRate: Number(p.taxRate),
      };
    });
  }
  async #detail(p) {
    const [summary] = await this.#summaries([p]);
    const stock = await this.inventory.availabilityByVariant(
      p.variants.map((v) => v.id),
    );
    const disc = (await this.pricing.forProducts([p])).get(p.id);
    return {
      ...summary,
      description: p.description,
      hsnCode: p.hsnCode,
      weightKg: Number(p.weightKg),
      tags: p.tags,
      metaTitle: p.metaTitle,
      metaDescription: p.metaDescription,
      viewCount: p.viewCount,
      salesCount: p.salesCount,
      basePrice: Number(p.basePrice),
      compareAtPrice: p.compareAtPrice && Number(p.compareAtPrice),
      updatedAt: p.updatedAt,
      activeDiscount: disc
        ? { percent: disc.percent, price: disc.price }
        : null,
      variants: p.variants.map((v) => {
        const base = Number(v.priceOverride ?? p.basePrice);
        return {
          id: v.id,
          sku: v.sku,
          barcode: v.barcode,
          name: v.name,
          attributes: v.attributes,
          price: disc ? round2(base - (base * disc.percent) / 100) : base,
          isActive: v.isActive,
          available: stock.get(v.id) ?? 0,
          inStock: (stock.get(v.id) ?? 0) > 0,
        };
      }),
      images: p.images.map((i) => ({
        id: i.id,
        url: i.url,
        alt: i.alt,
        isPrimary: i.isPrimary,
        variantId: i.variantId,
      })),
      specifications: p.specifications.map((s) => ({
        id: s.id,
        group: s.group,
        name: s.name,
        value: s.value,
      })),
    };
  }

  // ------------------------------------------------------------------ queries
  buildWhere(q, user) {
    const where = {};
    const and = [];
    const staff = user && (isStaff(user) || hasRole(user, ROLES.SELLER));
    if (!(staff && q.status))
      where.status = staff && q.status ? q.status : "active";
    else where.status = q.status;
    if (q.sellerId) where.sellerId = q.sellerId;
    if (q.mine && user) where.sellerId = user.id;
    if (q.brandId?.length) where.brandId = { [Op.in]: q.brandId };
    if (q.minPrice != null || q.maxPrice != null)
      where.basePrice = {
        ...(q.minPrice != null ? { [Op.gte]: q.minPrice } : {}),
        ...(q.maxPrice != null ? { [Op.lte]: q.maxPrice } : {}),
      };
    if (q.minRating) where.ratingAvg = { [Op.gte]: q.minRating };
    if (q.featured !== undefined) where.isFeatured = q.featured;
    if (q.q)
      and.push({
        [Op.or]: [
          { name: BaseRepository.like(q.q) },
          { sku: BaseRepository.like(q.q) },
          { shortDescription: BaseRepository.like(q.q) },
        ],
      });
    if (q.tag)
      and.push(
        literal(
          `JSON_CONTAINS(tags, JSON_QUOTE(${this.repo.sequelize.escape(q.tag)}))`,
        ),
      );
    if (and.length) where[Op.and] = and;
    return where;
  }
  async list(q, user) {
    const run = async () => {
      const where = this.buildWhere(q, user);
      if (q.categoryId)
        where.categoryId = {
          [Op.in]: await this.categories.idsWithDescendants(q.categoryId),
        };
      else if (q.categorySlug) {
        const c = await this.categories.bySlug(q.categorySlug);
        where.categoryId = {
          [Op.in]: await this.categories.idsWithDescendants(c.id),
        };
      }
      const r = await this.repo.paginate({
        where,
        include: this.repo.summaryInclude(),
        order: SORTS[q.sort] ?? SORTS.newest,
        page: q.page,
        pageSize: q.pageSize,
        distinct: true,
      });
      let items = await this.#summaries(r.items);
      if (q.inStock) {
        const ok = await this.inventory.productIdsInStock(
          items.map((i) => i.id),
        );
        items = items.filter((i) => ok.has(i.id));
      }
      return { items, meta: r.meta };
    };
    const cacheable = !user && !q.mine && !q.inStock; // anonymous catalogue traffic is served from Redis
    return cacheable
      ? cached(
          "products",
          `list:${crypto.createHash("md5").update(JSON.stringify(q)).digest("hex")}`,
          60,
          run,
        )
      : run();
  }
  async get(idOrSlug, user, { countView = true } = {}) {
    const isId = /^\d+$/.test(String(idOrSlug));
    const p = await this.repo.model.findOne({
      where: isId ? { id: Number(idOrSlug) } : { slug: idOrSlug },
      include: this.repo.detailInclude(),
    });
    if (
      !p ||
      (p.status !== "active" &&
        !(user && (isStaff(user) || p.sellerId === user.id)))
    )
      throw new NotFoundError("Product not found");
    if (countView) {
      this.repo.model
        .increment("viewCount", { where: { id: p.id } })
        .catch(() => {});
      eventBus.publish("product.viewed", { productId: p.id, name: p.name });
    }
    return this.#detail(p);
  }
  async featured(limit = 8) {
    return cached("products", `featured:${limit}`, 120, async () =>
      this.#summaries(
        await this.repo.findAll(
          { status: "active", isFeatured: true },
          {
            include: this.repo.summaryInclude(),
            limit,
            order: [["salesCount", "DESC"]],
          },
        ),
      ),
    );
  }
  async trending(limit = 8) {
    return cached("products", `trending:${limit}`, 120, async () =>
      this.#summaries(
        await this.repo.findAll(
          { status: "active" },
          {
            include: this.repo.summaryInclude(),
            limit,
            order: [[literal("(sales_count * 5 + view_count)"), "DESC"]],
          },
        ),
      ),
    );
  }
  async newArrivals(limit = 8) {
    return cached("products", `new:${limit}`, 120, async () =>
      this.#summaries(
        await this.repo.findAll(
          { status: "active" },
          {
            include: this.repo.summaryInclude(),
            limit,
            order: [["createdAt", "DESC"]],
          },
        ),
      ),
    );
  }
  async related(productId, limit = 8) {
    const p = await this.repo.getById(productId, {}, "Product");
    const catIds = await this.categories
      .idsWithDescendants(p.categoryId)
      .catch(() => [p.categoryId]);
    const rows = await this.repo.findAll(
      {
        status: "active",
        id: { [Op.ne]: p.id },
        [Op.or]: [
          { categoryId: p.categoryId },
          ...(p.brandId ? [{ brandId: p.brandId }] : []),
        ],
      },
      {
        include: this.repo.summaryInclude(),
        limit: limit * 2,
        order: [
          [
            literal(
              `(category_id = ${Number(p.categoryId)}) + (brand_id <=> ${p.brandId ?? "NULL"})`,
            ),
            "DESC",
          ],
          ["ratingAvg", "DESC"],
        ],
      },
    );
    void catIds;
    return this.#summaries(rows.slice(0, limit));
  }

  // ------------------------------------------------------------------ commands
  async #assertOwner(p, user) {
    if (isStaff(user)) return;
    if (hasRole(user, ROLES.SELLER) && p.sellerId === user.id) return;
    throw new ForbiddenError("You can only modify your own products");
  }
  async create(input, user) {
    const seller = hasRole(user, ROLES.SELLER) && !isStaff(user);
    if (seller) await this.#assertApprovedSeller(user.id);
    const category = await this.categories.get(input.categoryId);
    if (
      (await this.repo.exists({ sku: input.sku ?? "" }, { paranoid: false })) &&
      input.sku
    )
      throw new ConflictError(`SKU ${input.sku} already exists`);
    const slug = await uniqueSlug(
      input.name,
      async (s) =>
        !!(await this.repo.model.findOne({
          where: { slug: s },
          paranoid: false,
        })),
    );
    const sku =
      input.sku ??
      `P-${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 99)}`;
    const hsn = input.hsnCode ?? category.defaultHsn;
    const taxRate = input.taxRate ?? (await this.tax.rateForHsn(hsn));
    const variants = input.variants?.length
      ? input.variants
      : [{ name: "Default", attributes: {} }];
    const created = await this.repo.transaction(async (t) => {
      const p = await this.repo.create(
        {
          ...input,
          slug,
          sku,
          hsnCode: hsn,
          taxRate,
          sellerId: seller ? user.id : (input.sellerId ?? null),
          isFeatured: isStaff(user) ? !!input.isFeatured : false,
          status: input.status ?? (seller ? "draft" : "active"),
        },
        { transaction: t },
      );
      const vs = [];
      for (const [i, v] of variants.entries())
        vs.push(
          await this.m.ProductVariant.create(
            {
              productId: p.id,
              sku: v.sku ?? `${sku}-${i + 1}`,
              barcode: v.barcode,
              name: v.name,
              attributes: v.attributes ?? {},
              priceOverride: v.priceOverride,
              weightKg: v.weightKg,
            },
            { transaction: t },
          ),
        );
      if (input.images?.length)
        await this.m.ProductImage.bulkCreate(
          input.images.map((im, i) => ({
            productId: p.id,
            url: im.url,
            alt: im.alt ?? p.name,
            isPrimary: im.isPrimary ?? i === 0,
            sortOrder: i,
          })),
          { transaction: t },
        );
      if (input.specifications?.length)
        await this.m.ProductSpecification.bulkCreate(
          input.specifications.map((s, i) => ({
            productId: p.id,
            ...s,
            sortOrder: i,
          })),
          { transaction: t },
        );
      return { p, vs };
    });
    for (const [i, v] of variants.entries())
      if (v.initialStock)
        await this.inventory.receive({
          variantId: created.vs[i].id,
          productId: created.p.id,
          warehouseId: v.initialStock.warehouseId,
          quantity: v.initialStock.quantity,
          note: "initial stock",
          actor: user,
        });
    await invalidate("products");
    await this.audit.record({
      actor: user,
      action: "product.create",
      entity: "product",
      entityId: created.p.id,
    });
    return this.get(created.p.id, user, { countView: false });
  }
  async update(id, input, user) {
    const p = await this.repo.getById(id, {}, "Product");
    await this.#assertOwner(p, user);
    const patch = { ...input };
    delete patch.variants;
    delete patch.images;
    delete patch.specifications;
    if (!isStaff(user)) {
      delete patch.isFeatured;
      delete patch.sellerId;
    }
    if (input.name && input.name !== p.name && !input.slug)
      patch.slug = await uniqueSlug(
        input.name,
        async (s) =>
          !!(await this.repo.model.findOne({
            where: { slug: s, id: { [Op.ne]: id } },
            paranoid: false,
          })),
      );
    const oldPrice = Number(p.basePrice);
    await p.update(patch);
    if (input.specifications)
      await this.repo.transaction(async (t) => {
        await this.m.ProductSpecification.destroy({
          where: { productId: id },
          transaction: t,
        });
        await this.m.ProductSpecification.bulkCreate(
          input.specifications.map((s, i) => ({
            productId: id,
            ...s,
            sortOrder: i,
          })),
          { transaction: t },
        );
      });
    if (input.basePrice !== undefined && Number(input.basePrice) !== oldPrice)
      eventBus.publish(EVENTS.PRICE_CHANGED, {
        productId: id,
        name: p.name,
        oldPrice,
        newPrice: Number(input.basePrice),
      });
    await invalidate("products");
    await this.audit.record({
      actor: user,
      action: "product.update",
      entity: "product",
      entityId: id,
      changes: patch,
    });
    return this.get(id, user, { countView: false });
  }
  async setStatus(id, status, user) {
    return this.update(id, { status }, user);
  }
  async remove(id, user) {
    const p = await this.repo.getById(id, {}, "Product");
    await this.#assertOwner(p, user);
    await p.destroy();
    await invalidate("products");
    await this.audit.record({
      actor: user,
      action: "product.delete",
      entity: "product",
      entityId: id,
    });
  }
  async #assertApprovedSeller(userId) {
    if (this.sellers && !(await this.sellers.isApproved(userId)))
      throw new ForbiddenError("Your seller account is not approved yet");
  }
  attachSellers(sellers) {
    this.sellers = sellers;
  }

  // ---- variants
  async addVariant(productId, v, user) {
    const p = await this.repo.getById(productId, {}, "Product");
    await this.#assertOwner(p, user);
    const variant = await this.m.ProductVariant.create({
      productId,
      sku: v.sku ?? `${p.sku}-${Date.now().toString(36)}`,
      barcode: v.barcode,
      name: v.name,
      attributes: v.attributes ?? {},
      priceOverride: v.priceOverride,
      weightKg: v.weightKg,
    });
    if (v.initialStock)
      await this.inventory.receive({
        variantId: variant.id,
        productId,
        warehouseId: v.initialStock.warehouseId,
        quantity: v.initialStock.quantity,
        note: "initial stock",
        actor: user,
      });
    await invalidate("products");
    return variant.toJSON();
  }
  async updateVariant(productId, variantId, input, user) {
    const p = await this.repo.getById(productId, {}, "Product");
    await this.#assertOwner(p, user);
    const v = await this.m.ProductVariant.findOne({
      where: { id: variantId, productId },
    });
    if (!v) throw new NotFoundError("Variant not found");
    await v.update(input);
    await invalidate("products");
    return v.toJSON();
  }
  async removeVariant(productId, variantId, user) {
    const p = await this.repo.getById(productId, {}, "Product");
    await this.#assertOwner(p, user);
    if ((await this.m.ProductVariant.count({ where: { productId } })) <= 1)
      throw new BusinessRuleError("A product needs at least one variant");
    const v = await this.m.ProductVariant.findOne({
      where: { id: variantId, productId },
    });
    if (!v) throw new NotFoundError("Variant not found");
    await v.update({ isActive: false });
    await invalidate("products");
  }
  async lookupCode(code) {
    const v = await this.m.ProductVariant.findOne({
      where: { [Op.or]: [{ sku: code }, { barcode: code }] },
      include: [
        {
          model: this.m.Product,
          as: "product",
          attributes: ["id", "name", "slug"],
        },
      ],
    });
    if (!v) throw new NotFoundError("No variant with that SKU or barcode");
    return {
      variantId: v.id,
      sku: v.sku,
      barcode: v.barcode,
      name: v.name,
      product: v.product,
    };
  }

  // ---- images (Multer -> storage driver -> product_images)
  async addImages(productId, files, user) {
    const p = await this.repo.getById(productId, {}, "Product");
    await this.#assertOwner(p, user);
    const existing = await this.m.ProductImage.count({ where: { productId } });
    const out = [];
    for (const [i, f] of files.entries()) {
      const s = await this.storage.save(f, { folder: `products/${productId}` });
      out.push(
        await this.m.ProductImage.create({
          productId,
          url: s.url,
          storageKey: s.key,
          alt: p.name,
          sortOrder: existing + i,
          isPrimary: existing + i === 0,
        }),
      );
    }
    await invalidate("products");
    return out.map((i) => i.toJSON());
  }
  async setPrimaryImage(productId, imageId, user) {
    const p = await this.repo.getById(productId, {}, "Product");
    await this.#assertOwner(p, user);
    await this.m.ProductImage.update(
      { isPrimary: false },
      { where: { productId } },
    );
    const [n] = await this.m.ProductImage.update(
      { isPrimary: true },
      { where: { id: imageId, productId } },
    );
    if (!n) throw new NotFoundError("Image not found");
    await invalidate("products");
  }
  async removeImage(productId, imageId, user) {
    const p = await this.repo.getById(productId, {}, "Product");
    await this.#assertOwner(p, user);
    const im = await this.m.ProductImage.findOne({
      where: { id: imageId, productId },
    });
    if (!im) throw new NotFoundError("Image not found");
    await this.storage.remove(im.storageKey);
    await im.destroy();
    await invalidate("products");
  }

  // ---- internal interface (other modules call these; they never read the catalog DB)
  /** Everything cart/order need to price a line: effective unit price (after active discount), tax rate, seller, weight, image. */
  async pricingInfo(variantIds) {
    if (!variantIds.length) return new Map();
    const variants = await this.m.ProductVariant.findAll({
      where: { id: variantIds },
      include: [
        {
          model: this.m.Product,
          as: "product",
          paranoid: false,
          include: [
            {
              model: this.m.ProductImage,
              as: "images",
              separate: true,
              limit: 1,
              order: [["isPrimary", "DESC"]],
            },
          ],
        },
      ],
    });
    const disc = await this.pricing.forProducts(variants.map((v) => v.product));
    const out = new Map();
    for (const v of variants) {
      const p = v.product;
      const base = Number(v.priceOverride ?? p.basePrice);
      const d = disc.get(p.id);
      const price = d ? round2(base - (base * d.percent) / 100) : base;
      out.set(v.id, {
        variantId: v.id,
        productId: p.id,
        sellerId: p.sellerId,
        sku: v.sku,
        name: p.name,
        variantName: v.name,
        attributes: v.attributes,
        listPrice: base,
        unitPrice: price,
        taxRate: Number(p.taxRate),
        categoryId: p.categoryId,
        brandId: p.brandId,
        weightKg: Number(v.weightKg ?? p.weightKg),
        imageUrl: p.images?.[0]?.url ?? null,
        isSellable: v.isActive && p.status === "active" && !p.deletedAt,
      });
    }
    return out;
  }
  async applyRating(productId, average, count) {
    await this.repo.model.update(
      { ratingAvg: average, ratingCount: count },
      { where: { id: productId } },
    );
    await invalidate("products");
  }
  async addSales(items) {
    for (const i of items)
      await this.repo.model.increment("salesCount", {
        by: i.quantity,
        where: { id: i.productId },
      });
    await invalidate("products");
  }
  async ownerOf(productId) {
    const p = await this.repo.model.findByPk(productId, {
      attributes: ["sellerId"],
      paranoid: false,
    });
    return p?.sellerId ?? null;
  }
  async idsOwnedBy(sellerId) {
    return (await this.repo.findAll({ sellerId }, { attributes: ["id"] })).map(
      (p) => p.id,
    );
  }
  async exists(productId) {
    return this.repo.exists({ id: productId });
  }
  async names(ids) {
    const rows = await this.repo.findAll(
      { id: ids },
      { attributes: ["id", "name", "slug", "basePrice"], paranoid: false },
    );
    return new Map(rows.map((r) => [r.id, r]));
  }
  async summariesByIds(ids) {
    if (!ids.length) return [];
    return this.#summaries(
      await this.repo.findAll(
        { id: ids },
        { include: this.repo.summaryInclude() },
      ),
    );
  }
  /** API v2: keyset ("seek") pagination — stable under inserts, O(log n) at any depth, no COUNT(*). Cursor = last id of the previous page. */
  async keyset({ cursor, limit = 20, categoryId, brandId }) {
    const where = {
      status: "active",
      ...(cursor ? { id: { [Op.lt]: cursor } } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(brandId ? { brandId } : {}),
    };
    const rows = await this.repo.findAll(where, {
      include: this.repo.summaryInclude(),
      order: [["id", "DESC"]],
      limit: limit + 1,
    });
    const page = rows.slice(0, limit);
    return {
      items: await this.#summaries(page),
      nextCursor: rows.length > limit ? page.at(-1).id : null,
      limit,
    };
  }
  /** Map<productId, summary> (used by wishlist). */
  async summaryMap(ids) {
    return new Map((await this.summariesByIds(ids)).map((s) => [s.id, s]));
  }
  async defaultVariantId(productId) {
    const v = await this.m.ProductVariant.findOne({
      where: { productId, isActive: true },
      order: [["id", "ASC"]],
    });
    return v?.id ?? null;
  }
  /** Seller suspended: hide their products from the storefront (they stay in the DB). */
  async deactivateSellerProducts(sellerId) {
    await this.repo.model.update(
      { status: "draft" },
      { where: { sellerId, status: "active" } },
    );
    await invalidate("products");
  }
}
