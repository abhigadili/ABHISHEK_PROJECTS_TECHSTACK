import { z } from "zod";
import { idParams, pageQuery } from "../validators/common.js";
/** Builds the standard CRUD route list for a CrudService resolved lazily from the DI container. */
export function crudRoutes({
  path,
  name,
  getService,
  permission,
  readAuth = "user",
  readPermission,
  create,
  update,
  query = {},
  summaryName = name,
}) {
  const svc = () => getService();
  const listQuery = z.object({
    ...pageQuery,
    q: z.string().max(100).optional(),
    sort: z.string().max(60).optional(),
    ...query,
  });
  const read = {
    auth: readAuth,
    ...(readPermission ? { permission: readPermission } : {}),
  };
  return [
    {
      method: "get",
      path,
      ...read,
      query: listQuery,
      summary: `List ${summaryName}`,
      handler: async (req, res) => {
        const r = await svc().list(req.query);
        res.paginated(r.items, r.meta);
      },
    },
    {
      method: "post",
      path,
      permission,
      body: create,
      status: 201,
      summary: `Create ${summaryName}`,
      handler: async (req, res) =>
        res.created(await svc().create(req.body, req.user)),
    },
    {
      method: "get",
      path: `${path}/:id`,
      ...read,
      params: idParams,
      summary: `Get ${summaryName}`,
      handler: async (req, res) => res.ok(await svc().get(req.params.id)),
    },
    {
      method: "put",
      path: `${path}/:id`,
      permission,
      params: idParams,
      body: update ?? create.partial(),
      summary: `Update ${summaryName}`,
      handler: async (req, res) =>
        res.ok(await svc().update(req.params.id, req.body, req.user)),
    },
    {
      method: "delete",
      path: `${path}/:id`,
      permission,
      params: idParams,
      status: 204,
      summary: `Delete ${summaryName}`,
      handler: async (req, res) => {
        await svc().remove(req.params.id, req.user);
        res.noContent();
      },
    },
  ];
}
