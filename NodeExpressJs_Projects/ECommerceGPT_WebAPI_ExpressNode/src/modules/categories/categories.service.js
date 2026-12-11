/** Categories (parent-child, nested tree via materialized path "1/4/9/"), activation cascade, category-brand mapping, SEO slugs. */
import { Op } from "sequelize";
import { BaseRepository } from "../../repositories/BaseRepository.js";
import { uniqueSlug } from "../../utils/slug.js";
import { cached, invalidate } from "../../utils/cache.js";
import { BusinessRuleError, NotFoundError } from "../../errors/AppError.js";

export const categoryDto = (c) => ({
  id: c.id,
  parentId: c.parentId,
  name: c.name,
  slug: c.slug,
  description: c.description,
  imageUrl: c.imageUrl,
  isActive: c.isActive,
  sortOrder: c.sortOrder,
  depth: c.depth,
  path: c.path,
  defaultHsn: c.defaultHsn,
  metaTitle: c.metaTitle,
  metaDescription: c.metaDescription,
});

export class CategoryRepository extends BaseRepository {
  constructor(m) {
    super(m.catalog.Category);
    this.m = m.catalog;
  }
  descendants(path, opts) {
    return this.model.findAll({
      where: { path: { [Op.like]: `${path}%` } },
      ...opts,
    });
  }
}
export class CategoryService {
  constructor({ categoryRepo, models }) {
    this.repo = categoryRepo;
    this.m = models.catalog;
  }
  async #slug(name, ignoreId) {
    return uniqueSlug(
      name,
      async (s) =>
        !!(await this.repo.findOne({
          slug: s,
          ...(ignoreId ? { id: { [Op.ne]: ignoreId } } : {}),
        })),
    );
  }

  async create(input) {
    let parent = null;
    if (input.parentId) {
      parent = await this.repo.getById(input.parentId, {}, "Parent category");
      if (parent.depth >= 3)
        throw new BusinessRuleError(
          "Categories can be nested at most 4 levels deep",
        );
    }
    const row = await this.repo.transaction(async (t) => {
      const c = await this.repo.create(
        {
          ...input,
          slug: input.slug ?? (await this.#slug(input.name)),
          depth: parent ? parent.depth + 1 : 0,
          path: "",
        },
        { transaction: t },
      );
      await c.update(
        { path: `${parent?.path ?? ""}${c.id}/` },
        { transaction: t },
      );
      return c;
    });
    await invalidate("categories", "products");
    return categoryDto(row);
  }
  async update(id, input) {
    const c = await this.repo.getById(id, {}, "Category");
    const patch = { ...input };
    if (input.name && !input.slug && input.name !== c.name)
      patch.slug = await this.#slug(input.name, id);
    if (input.parentId !== undefined && input.parentId !== c.parentId)
      await this.#move(c, input.parentId);
    delete patch.parentId;
    await c.update(patch);
    if (input.isActive === false) await this.#cascadeDeactivate(c);
    await invalidate("categories", "products");
    return categoryDto(await c.reload());
  }
  async #move(c, newParentId) {
    const parent = newParentId
      ? await this.repo.getById(newParentId, {}, "Parent category")
      : null;
    if (parent && parent.path.startsWith(c.path))
      throw new BusinessRuleError(
        "A category cannot be moved under itself or its own child",
      );
    const newPath = `${parent?.path ?? ""}${c.id}/`;
    const depthDelta = (parent ? parent.depth + 1 : 0) - c.depth;
    const oldPath = c.path;
    await this.repo.transaction(async (t) => {
      for (const d of await this.repo.descendants(oldPath, { transaction: t }))
        await d.update(
          {
            path: newPath + d.path.slice(oldPath.length),
            depth: d.depth + depthDelta,
          },
          { transaction: t },
        );
      await this.repo.model.update(
        { parentId: newParentId },
        { where: { id: c.id }, transaction: t },
      );
    });
    await c.reload();
  }
  async #cascadeDeactivate(c) {
    await this.repo.model.update(
      { isActive: false },
      { where: { path: { [Op.like]: `${c.path}%` } } },
    );
  }
  async setActive(id, isActive) {
    return this.update(id, { isActive });
  }
  async remove(id) {
    const c = await this.repo.getById(id, {}, "Category");
    if (await this.repo.exists({ parentId: id }))
      throw new BusinessRuleError("Category has child categories");
    if (
      await this.m.Product.count({ where: { categoryId: id }, paranoid: false })
    )
      throw new BusinessRuleError(
        "Category still has products; move or archive them first",
      );
    await c.destroy();
    await invalidate("categories");
  }
  async get(id) {
    const c = await this.repo.getById(id, {}, "Category");
    const ids = c.path.split("/").filter(Boolean).map(Number);
    const crumbs = await this.repo.findAll(
      { id: ids },
      { order: [["depth", "ASC"]] },
    );
    const kids = await this.repo.findAll(
      { parentId: id, isActive: true },
      { order: [["sortOrder", "ASC"]] },
    );
    return {
      ...categoryDto(c),
      breadcrumb: crumbs.map((x) => ({ id: x.id, name: x.name, slug: x.slug })),
      children: kids.map(categoryDto),
    };
  }
  async bySlug(slug) {
    const c = await this.repo.findOne({ slug });
    if (!c) throw new NotFoundError("Category not found");
    return this.get(c.id);
  }
  /** Whole tree, cached. includeInactive is for admin screens. */
  tree({ includeInactive = false } = {}) {
    return cached("categories", `tree:${includeInactive}`, 300, async () => {
      const rows = (
        await this.repo.findAll(includeInactive ? {} : { isActive: true }, {
          order: [
            ["depth", "ASC"],
            ["sortOrder", "ASC"],
            ["name", "ASC"],
          ],
        })
      ).map(categoryDto);
      const byId = new Map(rows.map((r) => [r.id, { ...r, children: [] }]));
      const roots = [];
      for (const r of byId.values())
        (r.parentId && byId.get(r.parentId)
          ? byId.get(r.parentId).children
          : roots
        ).push(r);
      return roots;
    });
  }
  async roots() {
    return (await this.tree()).map(({ children, ...c }) => ({
      ...c,
      childCount: children.length,
    }));
  }
  /** Category id plus every descendant id: used by product filtering. */
  async idsWithDescendants(id) {
    const c = await this.repo.getById(id, {}, "Category");
    return (await this.repo.descendants(c.path, { attributes: ["id"] })).map(
      (x) => x.id,
    );
  }
  async list({ q, parentId, isActive, page, pageSize }) {
    const where = {};
    if (q) where.name = BaseRepository.like(q);
    if (parentId !== undefined)
      where.parentId = parentId === 0 ? null : parentId;
    if (isActive !== undefined) where.isActive = isActive;
    const r = await this.repo.paginate({
      where,
      order: [
        ["depth", "ASC"],
        ["sortOrder", "ASC"],
        ["name", "ASC"],
      ],
      page,
      pageSize,
    });
    return { items: r.items.map(categoryDto), meta: r.meta };
  }
  // category <-> brand mapping
  async brandsOf(id) {
    const c = await this.repo.getById(
      id,
      {
        include: [
          { model: this.m.Brand, as: "brands", through: { attributes: [] } },
        ],
      },
      "Category",
    );
    return c.brands.map((b) => ({ id: b.id, name: b.name, slug: b.slug }));
  }
  async setBrands(id, brandIds) {
    const c = await this.repo.getById(id, {}, "Category");
    const brands = await this.m.Brand.findAll({ where: { id: brandIds } });
    if (brands.length !== new Set(brandIds).size)
      throw new BusinessRuleError("Unknown brand id in the list");
    await c.setBrands(brands);
    await invalidate("categories");
    return this.brandsOf(id);
  }
}
