/** ecommerce_gpt_admin_db: admin_users, audit_logs, application_settings + tax_rates, cms_banners, cms_pages, home_sections */
import {
  T,
  S,
  req,
  opt,
  bool,
  json,
  define,
} from "../../config/modelHelpers.js";
export function initAdminModels(sq) {
  const AdminUser = define(sq, "AdminUser", "admin_users", {
    userId: req(T.INTEGER, { unique: true }),
    department: opt(S(80)),
    designation: opt(S(80)),
    isSuper: bool(false),
    lastAdminLoginAt: opt(T.DATE),
  });
  const AuditLog = define(
    sq,
    "AuditLog",
    "audit_logs",
    {
      userId: opt(T.INTEGER),
      userEmail: opt(S(190)),
      roles: opt(S(120)),
      action: req(S(80)),
      entity: opt(S(60)),
      entityId: opt(S(60)),
      method: opt(S(10)),
      path: opt(S(300)),
      statusCode: opt(T.INTEGER),
      ip: opt(S(64)),
      userAgent: opt(S(300)),
      requestId: opt(S(64)),
      changes: json(),
    },
    {
      updatedAt: false,
      indexes: [
        { fields: ["user_id", "created_at"] },
        { fields: ["entity", "entity_id"] },
        { fields: ["action"] },
      ],
    },
  );
  const ApplicationSetting = define(
    sq,
    "ApplicationSetting",
    "application_settings",
    {
      key: req(S(80), { unique: true }),
      value: req(T.TEXT),
      type: req(T.ENUM("string", "number", "boolean", "json"), {
        defaultValue: "string",
      }),
      description: opt(S(300)),
      isPublic: bool(false),
      updatedBy: opt(T.INTEGER),
    },
  );
  const TaxRate = define(sq, "TaxRate", "tax_rates", {
    hsnCode: req(S(12), { unique: true }),
    description: req(S(200)),
    gstRate: req(T.DECIMAL(5, 2)),
    cessRate: req(T.DECIMAL(5, 2), { defaultValue: 0 }),
    isActive: bool(true),
  });
  const CmsBanner = define(sq, "CmsBanner", "cms_banners", {
    title: req(S(160)),
    imageUrl: req(S(600)),
    linkUrl: opt(S(400)),
    position: req(S(30), { defaultValue: "home_hero" }),
    sortOrder: req(T.INTEGER, { defaultValue: 0 }),
    startsAt: opt(T.DATE),
    endsAt: opt(T.DATE),
    isActive: bool(true),
  });
  const CmsPage = define(sq, "CmsPage", "cms_pages", {
    slug: req(S(120), { unique: true }),
    title: req(S(200)),
    content: req(T.TEXT("long")),
    isPublished: bool(true),
    metaTitle: opt(S(160)),
    metaDescription: opt(S(300)),
  });
  const HomeSection = define(sq, "HomeSection", "home_sections", {
    key: req(S(60), { unique: true }),
    type: req(
      T.ENUM(
        "featured_products",
        "trending_products",
        "new_arrivals",
        "categories",
        "banners",
        "html",
      ),
    ),
    title: req(S(160)),
    config: json({}),
    sortOrder: req(T.INTEGER, { defaultValue: 0 }),
    isActive: bool(true),
  });
  return {
    AdminUser,
    AuditLog,
    ApplicationSetting,
    TaxRate,
    CmsBanner,
    CmsPage,
    HomeSection,
  };
}
