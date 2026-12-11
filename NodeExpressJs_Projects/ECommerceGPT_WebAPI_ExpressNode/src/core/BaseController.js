/** Thin controller base: resolves the service from the DI container and offers tiny helpers. Controllers contain NO business logic (HTTP in, DTO out). */
import { container } from "./Container.js";
export class BaseController {
  constructor(serviceName) {
    this.serviceName = serviceName;
  }
  get service() {
    return container.resolve(this.serviceName);
  }
}
export const idParam = (req) => Number(req.params.id);
export const pageOf = (req) => ({
  page: req.query.page ?? 1,
  pageSize: req.query.pageSize ?? 20,
});
