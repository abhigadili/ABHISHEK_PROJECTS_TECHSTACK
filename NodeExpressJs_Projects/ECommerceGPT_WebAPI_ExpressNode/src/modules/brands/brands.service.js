import { Op } from "sequelize";
import { BaseRepository } from "../../repositories/BaseRepository.js";
import { uniqueSlug } from "../../utils/slug.js";
import { cached, invalidate } from "../../utils/cache.js";
import { BusinessRuleError, NotFoundError } from "../../errors/AppError.js";
const dto = (b) => ({
  id: b.id,
  name: b.name,
  slug: b.slug,
  description: b.description,
  logoUrl: b.logoUrl,
  isActive: b.isActive,
});
export class BrandRepository extends BaseRepository {
  constructor(m) {
    super(m.catalog.Brand);
  }
}
export class BrandService {
  constructor({ brandRepo, models, storage }) {
    this.repo = brandRepo;
    this.m = models.catalog;
    this.storage = storage;
  }
  #slug(name, ignoreId) {
    return uniqueSlug(
      name,
      async (s) =>
        !!(await this.repo.findOne({
          slug: s,
          ...(ignoreId ? { id: { [Op.ne]: ignoreId } } : {}),
        })),
    );
  }
  async list({ q, isActive, page, pageSize }) {
    const where = {};
    if (q) where.name = BaseRepository.like(q);
    if (isActive !== undefined) where.isActive = isActive;
    const r = await this.repo.paginate({
      where,
      order: [["name", "ASC"]],
      page,
      pageSize,
    });
    return { items: r.items.map(dto), meta: r.meta };
  }
  all() {
    return cached("categories", "brands", 300, async () =>
      (
        await this.repo.findAll(
          { isActive: true },
          { order: [["name", "ASC"]] },
        )
      ).map(dto),
    );
  }
  async get(id) {
    return dto(await this.repo.getById(id, {}, "Brand"));
  }
  async bySlug(slug) {
    const b = await this.repo.findOne({ slug });
    if (!b) throw new NotFoundError("Brand not found");
    return dto(b);
  }
  async create(input) {
    const b = await this.repo.create({
      ...input,
      slug: input.slug ?? (await this.#slug(input.name)),
    });
    await invalidate("categories", "products");
    return dto(b);
  }
  async update(id, input) {
    const b = await this.repo.getById(id, {}, "Brand");
    const p = { ...input };
    if (input.name && !input.slug && input.name !== b.name)
      p.slug = await this.#slug(input.name, id);
    await b.update(p);
    await invalidate("categories", "products");
    return dto(b);
  }
  async setLogo(id, file) {
    const b = await this.repo.getById(id, {}, "Brand");
    const s = await this.storage.save(file, { folder: "brands" });
    await b.update({ logoUrl: s.url });
    return dto(b);
  }
  async remove(id) {
    const b = await this.repo.getById(id, {}, "Brand");
    if (await this.m.Product.count({ where: { brandId: id }, paranoid: false }))
      throw new BusinessRuleError("Brand still has products");
    await b.destroy();
    await invalidate("categories");
  }
}
