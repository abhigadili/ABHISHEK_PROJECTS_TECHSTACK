/** Configuration & content: application settings, GST tax rates, CMS (banners, pages, homepage sections), audit log. */
import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import { crudRoutes } from "../../core/crudRoutes.js";
import { idParams, pageQuery, boolQ, money } from "../../validators/common.js";
const date = z.coerce.date();
const taxBody = z.object({
    hsnCode: z
        .string()
        .trim()
        .regex(/^\d{4,8}$/, "HSN must be 4-8 digits"),
    description: z.string().trim().min(2).max(200),
    gstRate: z.coerce.number().min(0).max(40),
    cessRate: z.coerce.number().min(0).max(100).optional(),
    isActive: z.boolean().optional(),
});
const bannerBody = z.object({
    title: z.string().trim().min(2).max(160),
    imageUrl: z.string().url().max(600),
    linkUrl: z.string().max(400).optional(),
    position: z.string().max(30).optional(),
    sortOrder: z.number().int().optional(),
    startsAt: date.nullable().optional(),
    endsAt: date.nullable().optional(),
    isActive: z.boolean().optional(),
});
const pageBody = z.object({
    slug: z
        .string()
        .trim()
        .toLowerCase()
        .regex(/^[a-z0-9-]{2,120}$/),
    title: z.string().trim().min(2).max(200),
    content: z.string().min(1).max(200000),
    isPublished: z.boolean().optional(),
    metaTitle: z.string().max(160).optional(),
    metaDescription: z.string().max(300).optional(),
});
const sectionBody = z.object({
    key: z
        .string()
        .trim()
        .regex(/^[a-z0-9_]{2,60}$/),
    type: z.enum(["featured_products", "trending_products", "new_arrivals", "categories", "banners", "html"]),
    title: z.string().trim().min(2).max(160),
    config: z.record(z.string(), z.any()).optional(),
    sortOrder: z.number().int().optional(),
    isActive: z.boolean().optional(),
});
const r = (n) => () => container.resolve(n);

export function adminRoutes() {
    return defineRoutes({
        tag: "Configuration & CMS",
        routes: [
            {
                method: "get",
                path: "/settings/public",
                auth: "public",
                summary: "Public storefront settings (store name, currency, thresholds)",
                handler: async (_req, res) => res.ok(await r("settingsService")().publicSettings()),
            },
            {
                method: "get",
                path: "/settings",
                permission: "settings:write",
                summary: "All application settings",
                handler: async (_req, res) => res.ok(await r("settingsService")().list()),
            },
            {
                method: "put",
                path: "/settings/:key",
                permission: "settings:write",
                params: z.object({ key: z.string().regex(/^[a-z_]{2,80}$/) }),
                body: z.object({
                    value: z.union([z.string(), z.number(), z.boolean(), z.record(z.string(), z.any())]),
                }),
                summary: "Change a setting (type-checked; takes effect immediately)",
                handler: async (req, res) =>
                    res.ok(await r("settingsService")().set(req.params.key, req.body.value, req.user)),
            },
            {
                method: "post",
                path: "/tax/calculate",
                auth: "public",
                body: z.object({
                    amount: money,
                    rate: z.coerce.number().min(0).max(40).default(18),
                    sellerState: z.string().max(80),
                    shipToState: z.string().max(80),
                }),
                summary: "GST calculator: CGST+SGST within a state, IGST across states",
                handler: async (req, res) =>
                    res.ok(
                        r("taxService")().split({
                            taxable: req.body.amount,
                            rate: req.body.rate,
                            sellerState: req.body.sellerState,
                            shipToState: req.body.shipToState,
                        }),
                    ),
            },
            ...crudRoutes({
                path: "/tax/rates",
                name: "tax rate",
                getService: r("taxService"),
                permission: "tax:write",
                readAuth: "public",
                create: taxBody,
            }),
            {
                method: "get",
                path: "/cms/home",
                auth: "public",
                summary: "Homepage: banners + sections resolved to products/categories (cached)",
                handler: async (_req, res) => res.ok(await r("homeService")().home()),
            },
            {
                method: "get",
                path: "/cms/pages/:slug",
                auth: "public",
                params: z.object({ slug: z.string().max(120) }),
                summary: "A published CMS page",
                handler: async (req, res) => res.ok(await r("pageService")().bySlug(req.params.slug)),
            },
            ...crudRoutes({
                path: "/cms/banners",
                name: "banner",
                getService: r("bannerService"),
                permission: "cms:write",
                readAuth: "public",
                create: bannerBody,
                query: { isActive: boolQ },
            }),
            ...crudRoutes({
                path: "/cms/pages",
                name: "page",
                getService: r("pageService"),
                permission: "cms:write",
                readAuth: "user",
                readPermission: "cms:write",
                create: pageBody,
            }),
            ...crudRoutes({
                path: "/cms/sections",
                name: "home section",
                getService: r("homeSectionService"),
                permission: "cms:write",
                readAuth: "public",
                create: sectionBody,
            }),
            {
                method: "get",
                path: "/audit-logs",
                permission: "audit:read",
                query: z.object({
                    ...pageQuery,
                    userId: z.coerce.number().int().optional(),
                    action: z.string().max(80).optional(),
                    entity: z.string().max(60).optional(),
                    from: z.string().optional(),
                    to: z.string().optional(),
                }),
                summary: "Audit trail",
                handler: async (req, res) => {
                    const x = await r("auditService")().search(req.query);
                    res.paginated(x.items, x.meta);
                },
            },
        ],
    });
}
