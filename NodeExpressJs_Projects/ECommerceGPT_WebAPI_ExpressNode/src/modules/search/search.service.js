/** Search management: MySQL FULLTEXT product search with relevance, autocomplete (products, brands, categories) cached in Redis, popular-search leaderboard (Redis sorted set). */
import { QueryTypes } from "sequelize";
import { redis } from "../../config/redis.js";
import { config } from "../../config/environment.js";
import { cached } from "../../utils/cache.js";

const boolean = (q) =>
  q
    .split(/\s+/)
    .filter((w) => w.length > 1)
    .map((w) => `+${w.replace(/[+\-<>()~*"@]/g, "")}*`)
    .join(" ");
export class SearchService {
  constructor({ models, productService }) {
    this.m = models.catalog;
    this.products = productService;
  }
  async search(q, { page = 1, pageSize = 20, user } = {}) {
    this.#track(q);
    const expr = boolean(q);
    if (!expr.replace(/[+*\s]/g, ""))
      return { items: [], meta: { page, pageSize, total: 0, totalPages: 1 } };
    const offset = (page - 1) * pageSize;
    const sq = this.m.Product.sequelize;
    const rows = await sq.query(
      `SELECT id, MATCH(name, short_description) AGAINST (:expr IN BOOLEAN MODE) AS score FROM products WHERE deleted_at IS NULL AND status = 'active' AND MATCH(name, short_description) AGAINST (:expr IN BOOLEAN MODE) ORDER BY score DESC, sales_count DESC LIMIT :limit OFFSET :offset`,
      {
        replacements: { expr, limit: pageSize, offset },
        type: QueryTypes.SELECT,
      },
    );
    const [{ total }] = await sq.query(
      `SELECT COUNT(*) AS total FROM products WHERE deleted_at IS NULL AND status = 'active' AND MATCH(name, short_description) AGAINST (:expr IN BOOLEAN MODE)`,
      { replacements: { expr }, type: QueryTypes.SELECT },
    );
    const byId = new Map(
      (await this.products.summariesByIds(rows.map((r) => r.id))).map((p) => [
        p.id,
        p,
      ]),
    );
    return {
      items: rows
        .map((r) => ({
          ...byId.get(r.id),
          score: Number(Number(r.score).toFixed(3)),
        }))
        .filter((x) => x.id),
      meta: {
        page,
        pageSize,
        total: Number(total),
        totalPages: Math.max(1, Math.ceil(Number(total) / pageSize)),
      },
    };
  }
  async autocomplete(q) {
    const term = q.trim().toLowerCase();
    if (term.length < 2) return { products: [], brands: [], categories: [] };
    return cached("search", `ac:${term}`, 120, async () => {
      const like = `${term.replace(/[%_\\]/g, "\\$&")}%`;
      const wide = `%${term.replace(/[%_\\]/g, "\\$&")}%`;
      const { Op } = await import("sequelize");
      const [products, brands, categories] = await Promise.all([
        this.m.Product.findAll({
          where: {
            status: "active",
            [Op.or]: [
              { name: { [Op.like]: like } },
              { name: { [Op.like]: wide } },
            ],
          },
          attributes: ["id", "name", "slug"],
          limit: 6,
          order: [["salesCount", "DESC"]],
        }),
        this.m.Brand.findAll({
          where: { isActive: true, name: { [Op.like]: like } },
          attributes: ["id", "name", "slug"],
          limit: 3,
        }),
        this.m.Category.findAll({
          where: { isActive: true, name: { [Op.like]: wide } },
          attributes: ["id", "name", "slug"],
          limit: 3,
        }),
      ]);
      return { products, brands, categories };
    });
  }
  #track(q) {
    if (config.redis.enabled)
      redis()
        .zincrby("search:popular", 1, q.trim().toLowerCase().slice(0, 60))
        .catch(() => {});
  }
  async popular(limit = 10) {
    if (!config.redis.enabled) return [];
    const rows = await redis().zrevrange(
      "search:popular",
      0,
      limit - 1,
      "WITHSCORES",
    );
    const out = [];
    for (let i = 0; i < rows.length; i += 2)
      out.push({ term: rows[i], searches: Number(rows[i + 1]) });
    return out;
  }
}
