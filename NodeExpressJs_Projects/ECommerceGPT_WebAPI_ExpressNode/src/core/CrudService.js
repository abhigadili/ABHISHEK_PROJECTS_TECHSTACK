/** Generic service for plain resources (template method: override the hooks for rules). Keeps the repository/service/controller layering without repeating boilerplate. */
import { Op } from "sequelize";
import { parseSort } from "../utils/pagination.js";
export class CrudService {
  constructor(
    repo,
    {
      label = "Resource",
      searchFields = [],
      sortable = ["id", "createdAt"],
      dto = (x) => x.toJSON?.() ?? x,
      defaultOrder = [["id", "DESC"]],
      listWhere = () => ({}),
    } = {},
  ) {
    this.repo = repo;
    this.opts = { label, searchFields, sortable, dto, defaultOrder, listWhere };
  }
  async list(query = {}) {
    const { searchFields, sortable, dto, defaultOrder, listWhere } = this.opts;
    const where = { ...listWhere(query) };
    if (query.q && searchFields.length)
      where[Op.or] = searchFields.map((f) => ({
        [f]: { [Op.like]: `%${query.q}%` },
      }));
    const r = await this.repo.paginate({
      where,
      order: parseSort(query.sort, sortable, defaultOrder),
      page: query.page,
      pageSize: query.pageSize,
    });
    return { items: r.items.map(dto), meta: r.meta };
  }
  async get(id) {
    return this.opts.dto(await this.repo.getById(id, {}, this.opts.label));
  }
  async create(input, actor) {
    const v = await this.beforeSave(input, null, actor);
    const row = await this.repo.create(v);
    await this.afterSave(row, "create", actor);
    return this.opts.dto(row);
  }
  async update(id, input, actor) {
    const row = await this.repo.getById(id, {}, this.opts.label);
    const v = await this.beforeSave(input, row, actor);
    await row.update(v);
    await this.afterSave(row, "update", actor);
    return this.opts.dto(row);
  }
  async remove(id, actor) {
    const row = await this.repo.getById(id, {}, this.opts.label);
    await this.beforeRemove(row);
    await row.destroy();
    await this.afterSave(row, "delete", actor);
  }
  async beforeSave(input) {
    return input;
  }
  async beforeRemove() {}
  async afterSave() {}
}
