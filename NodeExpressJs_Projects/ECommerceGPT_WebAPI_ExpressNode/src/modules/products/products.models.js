/** ecommerce_gpt_catalog_db: products, categories, brands, category_brands, product_variants, product_images, product_specifications */
import {
  T,
  S,
  req,
  opt,
  bool,
  json,
  money,
  define,
} from "../../config/modelHelpers.js";
export function initCatalogModels(sq) {
  const Category = define(
    sq,
    "Category",
    "categories",
    {
      parentId: opt(T.INTEGER),
      name: req(S(120)),
      slug: req(S(190), { unique: true }),
      description: opt(T.TEXT),
      imageUrl: opt(S(500)),
      isActive: bool(true),
      sortOrder: req(T.INTEGER, { defaultValue: 0 }),
      path: req(S(255), { defaultValue: "" }),
      depth: req(T.INTEGER, { defaultValue: 0 }),
      defaultHsn: opt(S(12)),
      metaTitle: opt(S(160)),
      metaDescription: opt(S(300)),
    },
    { indexes: [{ fields: ["parent_id"] }, { fields: ["path"] }] },
  );
  const Brand = define(sq, "Brand", "brands", {
    name: req(S(120), { unique: true }),
    slug: req(S(190), { unique: true }),
    description: opt(T.TEXT),
    logoUrl: opt(S(500)),
    isActive: bool(true),
  });
  const CategoryBrand = define(
    sq,
    "CategoryBrand",
    "category_brands",
    {},
    { timestamps: false },
  );
  const Product = define(
    sq,
    "Product",
    "products",
    {
      sellerId: opt(T.INTEGER),
      categoryId: req(T.INTEGER),
      brandId: opt(T.INTEGER),
      name: req(S(220)),
      slug: req(S(240), { unique: true }),
      sku: req(S(60), { unique: true }),
      shortDescription: opt(S(500)),
      description: opt(T.TEXT("long")),
      basePrice: money(),
      compareAtPrice: { type: T.DECIMAL(12, 2), allowNull: true },
      currency: req(S(3), { defaultValue: "INR" }),
      taxRate: req(T.DECIMAL(5, 2), { defaultValue: 18 }),
      hsnCode: opt(S(12)),
      weightKg: req(T.DECIMAL(8, 3), { defaultValue: 0.5 }),
      status: req(T.ENUM("draft", "active", "archived"), {
        defaultValue: "active",
      }),
      isFeatured: bool(false),
      ratingAvg: req(T.DECIMAL(3, 2), { defaultValue: 0 }),
      ratingCount: req(T.INTEGER, { defaultValue: 0 }),
      salesCount: req(T.INTEGER, { defaultValue: 0 }),
      viewCount: req(T.INTEGER, { defaultValue: 0 }),
      metaTitle: opt(S(160)),
      metaDescription: opt(S(300)),
      tags: json([]),
    },
    {
      paranoid: true,
      version: true,
      indexes: [
        { fields: ["category_id"] },
        { fields: ["brand_id"] },
        { fields: ["seller_id"] },
        { fields: ["status", "is_featured"] },
        { fields: ["base_price"] },
      ],
    },
  );
  const ProductVariant = define(
    sq,
    "ProductVariant",
    "product_variants",
    {
      productId: req(T.INTEGER),
      sku: req(S(70), { unique: true }),
      barcode: opt(S(40), { unique: true }),
      name: req(S(160)),
      attributes: json({}),
      priceOverride: { type: T.DECIMAL(12, 2), allowNull: true },
      isActive: bool(true),
      weightKg: { type: T.DECIMAL(8, 3), allowNull: true },
    },
    { indexes: [{ fields: ["product_id"] }] },
  );
  const ProductImage = define(
    sq,
    "ProductImage",
    "product_images",
    {
      productId: req(T.INTEGER),
      variantId: opt(T.INTEGER),
      url: req(S(600)),
      storageKey: opt(S(300)),
      alt: opt(S(200)),
      sortOrder: req(T.INTEGER, { defaultValue: 0 }),
      isPrimary: bool(false),
    },
    { indexes: [{ fields: ["product_id"] }] },
  );
  const ProductSpecification = define(
    sq,
    "ProductSpecification",
    "product_specifications",
    {
      productId: req(T.INTEGER),
      group: req(S(80), { defaultValue: "General" }),
      name: req(S(120)),
      value: req(S(400)),
      sortOrder: req(T.INTEGER, { defaultValue: 0 }),
    },
    { indexes: [{ fields: ["product_id"] }] },
  );

  Category.hasMany(Category, { foreignKey: "parentId", as: "children" });
  Category.belongsTo(Category, { foreignKey: "parentId", as: "parent" });
  Category.belongsToMany(Brand, {
    through: CategoryBrand,
    foreignKey: "categoryId",
    otherKey: "brandId",
    as: "brands",
  });
  Brand.belongsToMany(Category, {
    through: CategoryBrand,
    foreignKey: "brandId",
    otherKey: "categoryId",
    as: "categories",
  });
  Category.hasMany(Product, { foreignKey: "categoryId" });
  Product.belongsTo(Category, { foreignKey: "categoryId", as: "category" });
  Brand.hasMany(Product, { foreignKey: "brandId" });
  Product.belongsTo(Brand, { foreignKey: "brandId", as: "brand" });
  Product.hasMany(ProductVariant, {
    foreignKey: "productId",
    as: "variants",
    onDelete: "CASCADE",
  });
  ProductVariant.belongsTo(Product, { foreignKey: "productId", as: "product" });
  Product.hasMany(ProductImage, {
    foreignKey: "productId",
    as: "images",
    onDelete: "CASCADE",
  });
  ProductImage.belongsTo(Product, { foreignKey: "productId" });
  Product.hasMany(ProductSpecification, {
    foreignKey: "productId",
    as: "specifications",
    onDelete: "CASCADE",
  });
  ProductSpecification.belongsTo(Product, { foreignKey: "productId" });
  return {
    Category,
    Brand,
    CategoryBrand,
    Product,
    ProductVariant,
    ProductImage,
    ProductSpecification,
  };
}
