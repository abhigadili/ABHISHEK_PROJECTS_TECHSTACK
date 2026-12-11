/**
 * Repository pattern: the ONLY place that talks to Sequelize models. Services depend on repositories, never on models directly,
 * so persistence can change without touching business logic. Every method accepts `{ transaction }`.
 */
import { Op } from "sequelize";
import { NotFoundError } from "../errors/AppError.js";

export class BaseRepository {
  constructor(model) {
    this.model = model;
  }
  get sequelize() {
    return this.model.sequelize;
  }
  transaction(fn) {
    return this.sequelize.transaction(fn);
  }
  findById(id, opts = {}) {
    return this.model.findByPk(id, opts);
  }
  async getById(id, opts = {}, what = this.model.name) {
    const row = await this.findById(id, opts);
    if (!row) throw new NotFoundError(`${what} ${id} not found`);
    return row;
  }
  findOne(where, opts = {}) {
    return this.model.findOne({ where, ...opts });
  }
  findAll(where = {}, opts = {}) {
    return this.model.findAll({ where, ...opts });
  }
  create(values, opts = {}) {
    return this.model.create(values, opts);
  }
  bulkCreate(rows, opts = {}) {
    return this.model.bulkCreate(rows, opts);
  }
  async update(id, values, opts = {}) {
    const row = await this.getById(id, opts);
    return row.update(values, opts);
  }
  async delete(id, opts = {}) {
    const row = await this.getById(id, opts);
    await row.destroy(opts);
    return row;
  }
  count(where = {}, opts = {}) {
    return this.model.count({ where, ...opts });
  }
  exists(where, opts = {}) {
    return this.model.count({ where, limit: 1, ...opts }).then((c) => c > 0);
  }
  /** Offset pagination with total count; `order` is whitelisted by the caller. */
  async paginate({
    where = {},
    order = [["id", "DESC"]],
    page = 1,
    pageSize = 20,
    include,
    attributes,
    distinct = false,
    transaction,
  } = {}) {
    const limit = Math.min(Math.max(Number(pageSize) || 20, 1), 100);
    const p = Math.max(Number(page) || 1, 1);
    const { rows, count } = await this.model.findAndCountAll({
      where,
      order,
      limit,
      offset: (p - 1) * limit,
      include,
      attributes,
      distinct,
      transaction,
    });
    return {
      items: rows,
      meta: {
        page: p,
        pageSize: limit,
        total: count,
        totalPages: Math.max(1, Math.ceil(count / limit)),
      },
    };
  }
  static like(term) {
    return { [Op.like]: `%${String(term).replace(/[%_\\]/g, "\\$&")}%` };
  }
}
export { Op };
