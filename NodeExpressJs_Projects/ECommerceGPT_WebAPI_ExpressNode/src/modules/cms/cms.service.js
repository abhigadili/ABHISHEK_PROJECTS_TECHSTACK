/** CMS management: banners, static pages, homepage sections. The public homepage payload is assembled here and cached. */
import { CrudService } from "../../core/CrudService.js";
import { cached, invalidate } from "../../utils/cache.js";
import { Op } from "sequelize";
import { NotFoundError } from "../../errors/AppError.js";

export class BannerService extends CrudService {
  constructor({ cmsRepos }) {
    super(cmsRepos.banner, {
      label: "Banner",
      searchFields: ["title"],
      sortable: ["sortOrder", "id"],
      defaultOrder: [["sortOrder", "ASC"]],
    });
  }
  async afterSave() {
    await invalidate("cms");
  }
}
export class PageService extends CrudService {
  constructor({ cmsRepos }) {
    super(cmsRepos.page, {
      label: "Page",
      searchFields: ["title", "slug"],
      sortable: ["slug", "id"],
    });
  }
  async afterSave() {
    await invalidate("cms");
  }
  async bySlug(slug) {
    const p = await this.repo.findOne({ slug, isPublished: true });
    if (!p) throw new NotFoundError("Page not found");
    return p.toJSON();
  }
}
export class HomeSectionService extends CrudService {
  constructor({ cmsRepos }) {
    super(cmsRepos.section, {
      label: "Home section",
      sortable: ["sortOrder", "id"],
      defaultOrder: [["sortOrder", "ASC"]],
    });
  }
  async afterSave() {
    await invalidate("cms");
  }
}

export class HomeService {
  constructor({ cmsRepos, productService, categoryService }) {
    this.r = cmsRepos;
    this.products = productService;
    this.categories = categoryService;
  }
  /** Homepage = banners + the configured sections, each resolved to real data. */
  home() {
    return cached("cms", "home", 120, async () => {
      const now = new Date();
      const banners = await this.r.banner.findAll(
        {
          isActive: true,
          [Op.and]: [
            { [Op.or]: [{ startsAt: null }, { startsAt: { [Op.lte]: now } }] },
            { [Op.or]: [{ endsAt: null }, { endsAt: { [Op.gte]: now } }] },
          ],
        },
        { order: [["sortOrder", "ASC"]] },
      );
      const sections = await this.r.section.findAll(
        { isActive: true },
        { order: [["sortOrder", "ASC"]] },
      );
      const out = [];
      for (const s of sections) {
        const limit = Number(s.config?.limit ?? 8);
        let items = null;
        if (s.type === "featured_products")
          items = await this.products.featured(limit);
        else if (s.type === "trending_products")
          items = await this.products.trending(limit);
        else if (s.type === "new_arrivals")
          items = await this.products.newArrivals(limit);
        else if (s.type === "categories") items = await this.categories.roots();
        else if (s.type === "banners") items = banners.map((b) => b.toJSON());
        else items = { html: s.config?.html ?? "" };
        out.push({ key: s.key, type: s.type, title: s.title, items });
      }
      return { banners: banners.map((b) => b.toJSON()), sections: out };
    });
  }
}
