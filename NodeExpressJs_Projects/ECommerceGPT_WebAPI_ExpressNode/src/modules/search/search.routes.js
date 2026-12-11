import { z } from "zod";
import { defineRoutes } from "../../core/routing.js";
import { container } from "../../core/Container.js";
import { pageQuery } from "../../validators/common.js";
const S = () => container.resolve("searchService");
export function searchRoutes() {
  return defineRoutes({
    tag: "Search",
    prefix: "/search",
    routes: [
      {
        method: "get",
        path: "/",
        auth: "public",
        query: z.object({ q: z.string().trim().min(2).max(100), ...pageQuery }),
        summary: "Full-text product search ranked by relevance",
        handler: async (req, res) => {
          const r = await S().search(req.query.q, req.query);
          res.paginated(r.items, r.meta);
        },
      },
      {
        method: "get",
        path: "/autocomplete",
        auth: "public",
        query: z.object({ q: z.string().trim().max(60) }),
        summary:
          "Suggestions for the search box (products, brands, categories)",
        handler: async (req, res) =>
          res.ok(await S().autocomplete(req.query.q)),
      },
      {
        method: "get",
        path: "/popular",
        auth: "public",
        query: z.object({
          limit: z.coerce.number().int().min(1).max(50).default(10),
        }),
        summary: "Most searched terms",
        handler: async (req, res) => res.ok(await S().popular(req.query.limit)),
      },
    ],
  });
}
