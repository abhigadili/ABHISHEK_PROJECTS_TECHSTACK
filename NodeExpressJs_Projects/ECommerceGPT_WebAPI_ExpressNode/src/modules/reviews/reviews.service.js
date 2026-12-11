/** Reviews: ratings + text + images, verified purchase, moderation, helpful votes, rating aggregate (stored procedure) pushed to the catalogue. */
import { Op, QueryTypes } from "sequelize";
import { BaseRepository } from "../../repositories/BaseRepository.js";
import {
  BusinessRuleError,
  NotFoundError,
  ForbiddenError,
  ConflictError,
} from "../../errors/AppError.js";
import { EVENTS, ROLES } from "../../constants/index.js";
import { eventBus } from "../../events/eventBus.js";
import { isStaff } from "../../middleware/auth.js";
import { sanitizeText } from "../../utils/sanitize.js";

const dto = (r, { mine } = {}) => ({
  id: r.id,
  productId: r.productId,
  userName: r.userName,
  rating: r.rating,
  title: r.title,
  body: r.body,
  isVerifiedPurchase: r.isVerifiedPurchase,
  status: r.status,
  helpfulCount: r.helpfulCount,
  images: (r.images ?? []).map((i) => i.url),
  createdAt: r.createdAt,
  ...(mine ? { moderationNote: r.moderationNote } : {}),
});
export class ReviewService {
  constructor({
    models,
    orderService,
    productService,
    settingsService,
    storage,
  }) {
    this.m = models.review;
    this.orders = orderService;
    this.products = productService;
    this.settings = settingsService;
    this.storage = storage;
    this.repo = new BaseRepository(this.m.Review);
  }
  async #recalc(productId) {
    await this.m.Review.sequelize.query("CALL sp_recalculate_rating(:pid)", {
      replacements: { pid: productId },
    });
    const r = await this.m.Rating.findOne({ where: { productId } });
    if (r)
      await this.products.applyRating(productId, Number(r.average), r.count);
    eventBus.publish(EVENTS.REVIEW_CHANGED, {
      productId,
      average: Number(r?.average ?? 0),
      count: r?.count ?? 0,
    });
  }
  async create(user, productId, input, files = []) {
    if (!(await this.products.exists(productId)))
      throw new NotFoundError("Product not found");
    const prior = await this.m.Review.findOne({
      where: { productId, userId: user.id },
      paranoid: false,
    });
    if (prior && !prior.deletedAt)
      throw new ConflictError("You have already reviewed this product");
    const orderId = await this.orders.hasPurchased(user.id, productId);
    const auto = await this.settings.get("review_auto_approve", true);
    const review = await this.m.Review.sequelize.transaction(async (t) => {
      const fields = {
        userName: user.name ?? user.email.split("@")[0],
        orderId,
        rating: input.rating,
        title: sanitizeText(input.title),
        body: sanitizeText(input.body),
        isVerifiedPurchase: !!orderId,
        status: auto ? "approved" : "pending",
        helpfulCount: 0,
        moderationNote: null,
      };
      let r;
      if (prior) {
        await prior.restore({ transaction: t });
        await this.m.ReviewImage.destroy({
          where: { reviewId: prior.id },
          transaction: t,
        });
        await this.m.ReviewVote.destroy({
          where: { reviewId: prior.id },
          transaction: t,
        });
        await prior.update(fields, { transaction: t });
        r = prior;
      } // a deleted review is restored (unique per user+product)
      else
        r = await this.m.Review.create(
          { productId, userId: user.id, ...fields },
          { transaction: t },
        );
      for (const f of files) {
        const saved = await this.storage.save(f, { folder: "reviews" });
        await this.m.ReviewImage.create(
          { reviewId: r.id, url: saved.url, storageKey: saved.key },
          { transaction: t },
        );
      }
      return r;
    });
    if (review.status === "approved") await this.#recalc(productId);
    return this.get(review.id, user);
  }
  async get(id, user) {
    const r = await this.m.Review.findByPk(id, {
      include: [{ model: this.m.ReviewImage, as: "images" }],
    });
    if (!r) throw new NotFoundError("Review not found");
    const mine = user && (user.id === r.userId || isStaff(user));
    if (r.status !== "approved" && !mine)
      throw new NotFoundError("Review not found");
    return dto(r, { mine });
  }
  async update(user, id, input) {
    const r = await this.m.Review.findByPk(id);
    if (!r) throw new NotFoundError("Review not found");
    if (r.userId !== user.id) throw new ForbiddenError();
    const auto = await this.settings.get("review_auto_approve", true);
    await r.update({
      ...(input.rating ? { rating: input.rating } : {}),
      ...(input.title !== undefined
        ? { title: sanitizeText(input.title) }
        : {}),
      ...(input.body !== undefined ? { body: sanitizeText(input.body) } : {}),
      status: auto ? "approved" : "pending",
    });
    await this.#recalc(r.productId);
    return this.get(id, user);
  }
  async remove(user, id) {
    const r = await this.m.Review.findByPk(id);
    if (!r) throw new NotFoundError("Review not found");
    if (r.userId !== user.id && !isStaff(user)) throw new ForbiddenError();
    await r.destroy();
    await this.#recalc(r.productId);
  }
  async forProduct(
    productId,
    { page = 1, pageSize = 10, sort = "recent", rating, verified },
  ) {
    const where = { productId, status: "approved" };
    if (rating) where.rating = rating;
    if (verified) where.isVerifiedPurchase = true;
    const order =
      sort === "helpful"
        ? [
            ["helpfulCount", "DESC"],
            ["id", "DESC"],
          ]
        : sort === "highest"
          ? [["rating", "DESC"]]
          : sort === "lowest"
            ? [["rating", "ASC"]]
            : [["id", "DESC"]];
    const r = await this.repo.paginate({
      where,
      order,
      page,
      pageSize,
      include: [{ model: this.m.ReviewImage, as: "images" }],
    });
    return { items: r.items.map((x) => dto(x)), meta: r.meta };
  }
  async summary(productId) {
    const r = await this.m.Rating.findOne({ where: { productId } });
    return {
      productId,
      average: Number(r?.average ?? 0),
      count: r?.count ?? 0,
      distribution: r?.distribution ?? { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    };
  }
  async vote(user, id, isHelpful) {
    const r = await this.m.Review.findByPk(id);
    if (!r || r.status !== "approved")
      throw new NotFoundError("Review not found");
    if (r.userId === user.id)
      throw new BusinessRuleError("You cannot vote on your own review");
    await this.m.ReviewVote.sequelize.transaction(async (t) => {
      const v = await this.m.ReviewVote.findOne({
        where: { reviewId: id, userId: user.id },
        transaction: t,
      });
      if (v) await v.update({ isHelpful }, { transaction: t });
      else
        await this.m.ReviewVote.create(
          { reviewId: id, userId: user.id, isHelpful },
          { transaction: t },
        );
      const c = await this.m.ReviewVote.count({
        where: { reviewId: id, isHelpful: true },
        transaction: t,
      });
      await r.update({ helpfulCount: c }, { transaction: t });
    });
    return { id, helpfulCount: (await r.reload()).helpfulCount };
  }
  async mine(user, { page = 1, pageSize = 20 }) {
    const r = await this.repo.paginate({
      where: { userId: user.id },
      order: [["id", "DESC"]],
      page,
      pageSize,
      include: [{ model: this.m.ReviewImage, as: "images" }],
    });
    return { items: r.items.map((x) => dto(x, { mine: true })), meta: r.meta };
  }
  // ---- moderation
  async queue({ status = "pending", page = 1, pageSize = 20 }) {
    const r = await this.repo.paginate({
      where: { status },
      order: [["id", "ASC"]],
      page,
      pageSize,
      include: [{ model: this.m.ReviewImage, as: "images" }],
    });
    return { items: r.items.map((x) => dto(x, { mine: true })), meta: r.meta };
  }
  async moderate(id, { status, note }, actor) {
    const r = await this.m.Review.findByPk(id);
    if (!r) throw new NotFoundError("Review not found");
    await r.update({ status, moderationNote: note, moderatedBy: actor.id });
    await this.#recalc(r.productId);
    return this.get(id, actor);
  }
}
