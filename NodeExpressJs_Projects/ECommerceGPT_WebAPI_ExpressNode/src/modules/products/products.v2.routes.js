import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
/** /api/v2: same resource, breaking change in the contract (cursor instead of page/pageSize, envelope meta { nextCursor }). v1 keeps working untouched. */
export function v2ProductRoutes() {
  return defineRoutes({
    tag: "Products v2",
    prefix: "/v2/products",
    routes: [
      {
        method: "get",
        path: "/",
        auth: "public",
        query: z.object({
          cursor: z.coerce.number().int().positive().optional(),
          limit: z.coerce.number().int().min(1).max(100).default(20),
          categoryId: z.coerce.number().int().optional(),
          brandId: z.coerce.number().int().optional(),
        }),
        summary:
          "Keyset-paginated product list (v2). Pass meta.nextCursor as ?cursor= to get the next page.",
        handler: async (req, res) => {
          const r = await container.resolve("productService").keyset(req.query);
          res.ok(r.items, {
            nextCursor: r.nextCursor,
            limit: r.limit,
            hasMore: r.nextCursor != null,
          });
        },
      },
    ],
  });
}
