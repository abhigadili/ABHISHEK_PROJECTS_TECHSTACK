/**
 * Idempotent seeder: roles/permissions, demo users, categories (nested), brands, products with variants/images/specs, warehouses + stock, coupons, discounts,
 * GST rates, delivery partners, CMS content and application settings. Safe to run repeatedly (find-or-create everywhere).
 * Demo password for every seeded account is printed at the end (it is demo data, not a secret).
 */
import fs from "node:fs";
import crypto from "node:crypto";
import bcrypt from "bcrypt";
import { getModels } from "../src/config/models.js";
import { closeAllDbs } from "../src/config/database.js";
import { PERMISSIONS, ROLE_PERMISSIONS } from "../src/constants/index.js";
import { DEFAULT_SETTINGS } from "../src/modules/settings/settings.service.js";
import { slugify } from "../src/utils/slug.js";

const barcodeFor = (sku) =>
  `8901${String(parseInt(crypto.createHash("sha1").update(sku).digest("hex").slice(0, 9), 16) % 1e9).padStart(9, "0")}`;
const DEMO_PASSWORD = "Demo@12345";
const m = getModels();
const seed = JSON.parse(
  fs.readFileSync(
    new URL("../database/seeders/data/catalog-seed.json", import.meta.url),
  ),
);
const log = (...a) => console.log(...a);
const [U, C, I, MK, SH, AD, CT] = [
  m.user,
  m.catalog,
  m.inventory,
  m.marketing,
  m.shipping,
  m.admin,
  m.cart,
];
void CT;

async function roles() {
  for (const p of PERMISSIONS)
    await U.Permission.findOrCreate({
      where: { name: p },
      defaults: { name: p },
    });
  for (const [role, perms] of Object.entries(ROLE_PERMISSIONS)) {
    const [r] = await U.Role.findOrCreate({
      where: { name: role },
      defaults: { name: role, description: `${role} role` },
    });
    const ps = await U.Permission.findAll({ where: { name: perms } });
    await r.setPermissions(ps);
  }
  log("roles + permissions ok");
}
async function users() {
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const defs = [
    ["admin@ecommerce-gpt.local", "Ada", "Admin", "admin"],
    ["manager@ecommerce-gpt.local", "Max", "Manager", "manager"],
    ["seller1@ecommerce-gpt.local", "Sara", "Seller", "seller"],
    ["seller2@ecommerce-gpt.local", "Sam", "Seller", "seller"],
    ["alice@example.com", "Alice", "Customer", "customer"],
    ["bob@example.com", "Bob", "Customer", "customer"],
  ];
  const out = {};
  for (const [email, firstName, lastName, role] of defs) {
    const [u] = await U.User.findOrCreate({
      where: { email },
      defaults: {
        email,
        firstName,
        lastName,
        passwordHash: hash,
        emailVerified: true,
        status: "active",
        phone:
          "98" +
          String(
            Math.abs(
              email.split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 7),
            ),
          )
            .slice(0, 8)
            .padEnd(8, "0"),
      },
    });
    const r = await U.Role.findOne({ where: { name: role } });
    await U.UserRole.findOrCreate({
      where: { userId: u.id, roleId: r.id },
      defaults: { userId: u.id, roleId: r.id },
    });
    out[email] = u;
  }
  const sellers = [
    [
      "seller1@ecommerce-gpt.local",
      "Sara Retail Pvt Ltd",
      "Karnataka",
      "Bengaluru",
      "29ABCDE1234F1Z5",
    ],
    [
      "seller2@ecommerce-gpt.local",
      "Sam Traders",
      "Maharashtra",
      "Mumbai",
      "27ABCDE1234F1Z5",
    ],
  ];
  for (const [email, businessName, state, city, gstin] of sellers)
    await U.SellerProfile.findOrCreate({
      where: { userId: out[email].id },
      defaults: {
        userId: out[email].id,
        businessName,
        state,
        city,
        gstin,
        status: "approved",
        approvedAt: new Date(),
        commissionPct: 10,
      },
    });
  for (const [email, name, city, state, pin] of [
    ["alice@example.com", "Alice Customer", "Bengaluru", "Karnataka", "560001"],
    ["bob@example.com", "Bob Customer", "Mumbai", "Maharashtra", "400001"],
  ]) {
    if (!(await U.Address.count({ where: { userId: out[email].id } })))
      await U.Address.create({
        userId: out[email].id,
        label: "Home",
        fullName: name,
        phone: "9876543210",
        line1: "12 MG Road",
        city,
        state,
        postalCode: pin,
        isDefault: true,
      });
  }
  log("users ok");
  return out;
}
async function catalog(u) {
  const roots = {};
  const subs = {
    Electronics: ["Televisions", "Audio"],
    Computers: ["Laptops", "Accessories"],
    Fashion: ["Footwear", "Clothing"],
  };
  const hsn = {
    Electronics: "8528",
    Computers: "8471",
    Mobiles: "8517",
    Fashion: "6109",
    "Home & Kitchen": "8516",
    Books: "4901",
    Sports: "9506",
  };
  const ensureCat = async (name, parent, sortOrder = 0) => {
    const found = await C.Category.findOne({ where: { slug: slugify(name) } });
    if (found) return found;
    const c = await C.Category.create({
      name,
      slug: slugify(name),
      parentId: parent?.id ?? null,
      depth: parent ? parent.depth + 1 : 0,
      path: "",
      description: `${name} products`,
      defaultHsn: parent?.defaultHsn ?? hsn[name],
      sortOrder,
      metaTitle: `Buy ${name} online`,
    });
    await c.update({ path: `${parent?.path ?? ""}${c.id}/` });
    return c;
  };
  let i = 0;
  for (const c of seed.categories)
    roots[c.name] = await ensureCat(c.name, null, i++);
  const subCat = {};
  for (const [parent, names] of Object.entries(subs))
    for (const n of names) subCat[n] = await ensureCat(n, roots[parent]);
  const brands = {};
  for (const b of seed.brands) {
    const [br] = await C.Brand.findOrCreate({
      where: { name: b.name },
      defaults: {
        name: b.name,
        slug: slugify(b.name),
        description: b.description,
      },
    });
    brands[b.name] = br;
  }
  const sellerOf = {
    Acme: "seller1@ecommerce-gpt.local",
    Aero: "seller1@ecommerce-gpt.local",
    Lumen: "seller1@ecommerce-gpt.local",
    Nova: "seller1@ecommerce-gpt.local",
  };
  const gst = { Books: 0, Fashion: 12, Mobiles: 18 };
  const featured = new Set([
    "EL-1001",
    "MB-3001",
    "CP-2002",
    "EL-1004",
    "FS-4001",
    "HK-5001",
    "SP-7003",
    "CP-2001",
  ]);
  const sub = (p) =>
    /TV/.test(p.name)
      ? "Televisions"
      : /Headphones|Speaker|Earbuds/.test(p.name)
        ? "Audio"
        : /Laptop|Ultrabook/.test(p.name)
          ? "Laptops"
          : /Keyboard|Mouse|SSD|Monitor/.test(p.name)
            ? "Accessories"
            : /Shoes/.test(p.name)
              ? "Footwear"
              : /Jacket|T-Shirt/.test(p.name)
                ? "Clothing"
                : null;
  const variantsFor = (p) =>
    /Smartphone/.test(p.name)
      ? ["Black", "Blue"].flatMap((c) =>
          ["128GB", "256GB"].map((s) => ({
            suffix: `${c}-${s}`,
            name: `${c} / ${s}`,
            attrs: { color: c, storage: s },
            plus: s === "256GB" ? 3000 : 0,
          })),
        )
      : /Jacket|T-Shirt/.test(p.name)
        ? ["S", "M", "L", "XL"].map((s) => ({
            suffix: s,
            name: `Size ${s}`,
            attrs: { size: s },
            plus: 0,
          }))
        : /Shoes/.test(p.name)
          ? ["8", "9", "10"].map((s) => ({
              suffix: s,
              name: `UK ${s}`,
              attrs: { size: s },
              plus: 0,
            }))
          : [{ suffix: "STD", name: "Standard", attrs: {}, plus: 0 }];
  let n = 0;
  const created = [];
  for (const p of seed.products) {
    const exists = await C.Product.findOne({
      where: { sku: p.sku },
      paranoid: false,
    });
    if (exists) {
      created.push({
        prod: exists,
        stock: p.stock,
        vs: await C.ProductVariant.findAll({ where: { productId: exists.id } }),
      });
      continue;
    }
    const cat = subCat[sub(p)] ?? roots[p.categoryName];
    const brand = brands[p.brandName];
    const seller = u[sellerOf[p.brandName] ?? "seller2@ecommerce-gpt.local"];
    const prod = await C.Product.create({
      sellerId: seller.id,
      categoryId: cat.id,
      brandId: brand.id,
      name: p.name,
      slug: slugify(`${p.name}-${p.sku}`),
      sku: p.sku,
      shortDescription: p.description,
      description: p.longDescription,
      basePrice: p.price,
      compareAtPrice: p.compareAtPrice,
      taxRate: gst[p.categoryName] ?? 18,
      hsnCode: hsn[p.categoryName],
      weightKg: p.weightKg,
      isFeatured: featured.has(p.sku),
      tags: p.tags,
      metaTitle: p.name,
      status: "active",
      salesCount: 0,
    });
    const vs = [];
    for (const v of variantsFor(p))
      vs.push(
        await C.ProductVariant.create({
          productId: prod.id,
          sku: `${p.sku}-${v.suffix}`,
          barcode: barcodeFor(`${p.sku}-${v.suffix}`),
          name: v.name,
          attributes: v.attrs,
          priceOverride: v.plus ? p.price + v.plus : null,
        }),
      );
    for (let k = 0; k < 3; k++)
      await C.ProductImage.create({
        productId: prod.id,
        url: `https://picsum.photos/seed/${p.sku}-${k}/800/800`,
        alt: `${p.name} view ${k + 1}`,
        sortOrder: k,
        isPrimary: k === 0,
      });
    let s = 0;
    for (const [k, val] of Object.entries(JSON.parse(p.specsJson || "{}")))
      await C.ProductSpecification.create({
        productId: prod.id,
        group: "General",
        name: k
          .replace(/([A-Z])/g, " $1")
          .replace(/^./, (x) => x.toUpperCase()),
        value: String(val),
        sortOrder: s++,
      });
    await C.ProductSpecification.create({
      productId: prod.id,
      group: "General",
      name: "Brand",
      value: p.brandName,
      sortOrder: s,
    });
    await C.CategoryBrand.findOrCreate({
      where: { categoryId: cat.id, brandId: brand.id },
      defaults: { categoryId: cat.id, brandId: brand.id },
    });
    created.push({ prod, stock: p.stock, vs });
  }
  log(`catalog ok (${created.length} products)`);
  return { created, roots, brands };
}
async function inventory(created) {
  const wh = [];
  for (const [code, name, city, state, pin, priority] of [
    [
      "BLR-01",
      "Bengaluru Fulfilment Centre",
      "Bengaluru",
      "Karnataka",
      "560100",
      1,
    ],
    ["MUM-01", "Mumbai Warehouse", "Mumbai", "Maharashtra", "400070", 2],
    ["DEL-01", "Delhi Warehouse", "Delhi", "Delhi", "110037", 3],
  ])
    wh.push(
      (
        await I.Warehouse.findOrCreate({
          where: { code },
          defaults: {
            code,
            name,
            city,
            state,
            postalCode: pin,
            priority,
            line1: "Industrial Area",
          },
        })
      )[0],
    );
  const split = [0.6, 0.25, 0.15];
  let rows = 0;
  for (const { prod, stock, vs } of created)
    for (const v of vs) {
      const per = Math.max(3, Math.floor(stock / vs.length));
      for (let i = 0; i < wh.length; i++) {
        const qty = Math.max(1, Math.round(per * split[i]));
        const [s, isNew] = await I.Stock.findOrCreate({
          where: { variantId: v.id, warehouseId: wh[i].id },
          defaults: {
            variantId: v.id,
            productId: prod.id,
            warehouseId: wh[i].id,
            onHand: qty,
            reserved: 0,
            reorderLevel: 5,
          },
        });
        if (isNew) {
          rows++;
          await I.StockMovement.create({
            stockId: s.id,
            variantId: v.id,
            productId: prod.id,
            warehouseId: wh[i].id,
            type: "receipt",
            quantity: qty,
            balanceAfter: qty,
            referenceType: "seed",
            note: "Opening stock",
          });
        }
      }
    }
  log(`inventory ok (${rows} new stock rows)`);
}
async function marketing(cat) {
  const defs = [
    {
      code: "WELCOME10",
      description: "10% off (max 500) on orders above 500",
      type: "percentage",
      value: 10,
      minOrderValue: 500,
      maxDiscount: 500,
      usageLimitPerUser: 3,
    },
    {
      code: "FLAT200",
      description: "Flat 200 off on orders above 1000",
      type: "fixed",
      value: 200,
      minOrderValue: 1000,
      usageLimitPerUser: 5,
    },
    {
      code: "BIGSPEND",
      description: "5% off (max 6000) on orders above 5000",
      type: "percentage",
      value: 5,
      minOrderValue: 5000,
      maxDiscount: 6000,
      usageLimitPerUser: 5,
    },
    {
      code: "FIRSTORDER",
      description: "15% off (max 750) on your first order",
      type: "percentage",
      value: 15,
      minOrderValue: 0,
      maxDiscount: 750,
      firstOrderOnly: true,
      usageLimitPerUser: 1,
    },
    {
      code: "ELEC5",
      description: "5% off on Electronics",
      type: "percentage",
      value: 5,
      minOrderValue: 1000,
      applicableCategoryIds: Object.values(cat.roots)
        .filter((c) => c.name === "Electronics")
        .map((c) => c.id),
      usageLimitPerUser: 5,
    },
    {
      code: "EXPIRED1",
      description: "An expired coupon (for tests)",
      type: "fixed",
      value: 100,
      minOrderValue: 0,
      expiresAt: new Date("2020-01-01"),
      usageLimitPerUser: 1,
    },
  ];
  for (const d of defs)
    await MK.Coupon.findOrCreate({ where: { code: d.code }, defaults: d });
  const [promo] = await MK.Promotion.findOrCreate({
    where: { slug: "sports-fest" },
    defaults: {
      name: "Sports Fest",
      slug: "sports-fest",
      description: "10% off all sports gear",
      startsAt: new Date(Date.now() - 86400000),
      endsAt: new Date(Date.now() + 90 * 86400000),
      isActive: true,
    },
  });
  await MK.Discount.findOrCreate({
    where: {
      promotionId: promo.id,
      scope: "category",
      targetId: cat.roots.Sports.id,
    },
    defaults: {
      promotionId: promo.id,
      scope: "category",
      targetId: cat.roots.Sports.id,
      type: "percentage",
      value: 10,
      startsAt: new Date(Date.now() - 86400000),
      endsAt: new Date(Date.now() + 90 * 86400000),
      isActive: true,
    },
  });
  log("coupons + promotion ok");
}
async function platform() {
  for (const [hsnCode, description, gstRate] of [
    ["8528", "Televisions & monitors", 18],
    ["8471", "Computers & accessories", 18],
    ["8517", "Mobile phones", 18],
    ["6109", "Apparel (T-shirts)", 12],
    ["8516", "Home appliances", 18],
    ["4901", "Printed books", 0],
    ["9506", "Sports goods", 18],
  ])
    await AD.TaxRate.findOrCreate({
      where: { hsnCode },
      defaults: { hsnCode, description, gstRate },
    });
  for (const d of [
    {
      code: "DELHIVERY",
      name: "Delhivery",
      baseFee: 49,
      perKgFee: 25,
      etaDaysStandard: 5,
      etaDaysExpress: 2,
    },
    {
      code: "BLUEDART",
      name: "Blue Dart",
      baseFee: 69,
      perKgFee: 30,
      etaDaysStandard: 4,
      etaDaysExpress: 1,
      expressMultiplier: 1.6,
    },
    {
      code: "DTDC",
      name: "DTDC",
      baseFee: 39,
      perKgFee: 22,
      etaDaysStandard: 6,
      etaDaysExpress: 3,
      supportsCod: true,
    },
  ])
    await SH.DeliveryPartner.findOrCreate({
      where: { code: d.code },
      defaults: {
        ...d,
        trackingUrlTemplate: `https://track.example.com/${d.code.toLowerCase()}/{tracking}`,
      },
    });
  for (const [title, slug2, position, sortOrder] of [
    ["Big Electronics Savings", "electronics", "home_hero", 1],
    ["Sports Fest: 10% off", "sports", "home_hero", 2],
    ["Free shipping above Rs. 999", "shipping", "home_strip", 3],
  ])
    await AD.CmsBanner.findOrCreate({
      where: { title },
      defaults: {
        title,
        imageUrl: `https://picsum.photos/seed/${slug2}-banner/1600/500`,
        linkUrl: `/category/${slug2}`,
        position,
        sortOrder,
      },
    });
  for (const [slug, title, content] of [
    [
      "about-us",
      "About us",
      "<h1>About ECommerce GPT</h1><p>A demo storefront powering the API.</p>",
    ],
    [
      "privacy-policy",
      "Privacy policy",
      "<h1>Privacy</h1><p>We only store what is needed to fulfil your orders.</p>",
    ],
    [
      "returns-policy",
      "Returns & refunds",
      "<h1>Returns</h1><p>Return delivered items within the return window for a full refund.</p>",
    ],
  ])
    await AD.CmsPage.findOrCreate({
      where: { slug },
      defaults: { slug, title, content },
    });
  for (const [key, type, title, sortOrder] of [
    ["hero", "banners", "Offers", 1],
    ["categories", "categories", "Shop by category", 2],
    ["featured", "featured_products", "Featured products", 3],
    ["trending", "trending_products", "Trending now", 4],
    ["new", "new_arrivals", "New arrivals", 5],
  ])
    await AD.HomeSection.findOrCreate({
      where: { key },
      defaults: { key, type, title, sortOrder, config: { limit: 8 } },
    });
  for (const [key, value, type, description, isPublic] of DEFAULT_SETTINGS)
    await AD.ApplicationSetting.findOrCreate({
      where: { key },
      defaults: { key, value, type, description, isPublic },
    });
  log("tax, delivery partners, CMS, settings ok");
}
await roles();
const u = await users();
const cat = await catalog(u);
await inventory(cat.created);
await marketing(cat);
await platform();
log(
  `\nSeed complete. Demo accounts (password ${DEMO_PASSWORD}):\n  admin@ecommerce-gpt.local (admin)\n  manager@ecommerce-gpt.local (manager)\n  seller1@ecommerce-gpt.local (seller, Karnataka)  seller2@ecommerce-gpt.local (seller, Maharashtra)\n  alice@example.com (customer, Karnataka)  bob@example.com (customer, Maharashtra)`,
);
await closeAllDbs();
