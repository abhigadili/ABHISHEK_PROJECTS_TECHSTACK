import { BaseController, idParam } from "../../core/BaseController.js";
import { BadRequestError } from "../../errors/AppError.js";
export class UserController extends BaseController {
  constructor() {
    super("userService");
  }
  list = async (req, res) => {
    const r = await this.service.list(req.query);
    res.paginated(r.items, r.meta);
  };
  get = async (req, res) => res.ok(await this.service.get(idParam(req)));
  create = async (req, res) =>
    res.created(await this.service.create(req.body, req.user));
  updateMe = async (req, res) =>
    res.ok(await this.service.updateProfile(req.user.id, req.body));
  avatar = async (req, res) => {
    if (!req.file) throw new BadRequestError("image file is required");
    res.ok(await this.service.setAvatar(req.user.id, req.file));
  };
  setStatus = async (req, res) =>
    res.ok(
      await this.service.setStatus(idParam(req), req.body.status, req.user),
    );
  setRoles = async (req, res) =>
    res.ok(await this.service.setRoles(idParam(req), req.body.roles, req.user));
  remove = async (req, res) => {
    await this.service.remove(idParam(req), req.user);
    res.noContent();
  };
  roles = async (_req, res) => res.ok(await this.service.listRoles());
  permissions = async (_req, res) => res.ok(this.service.listPermissions());
  createRole = async (req, res) =>
    res.created(await this.service.createRole(req.body, req.user));
  setRolePerms = async (req, res) =>
    res.ok(
      await this.service.setRolePermissions(
        req.params.roleId,
        req.body.permissions,
        req.user,
      ),
    );
  addresses = async (req, res) =>
    res.ok(await this.service.listAddresses(req.user.id));
  address = async (req, res) =>
    res.ok(await this.service.getAddress(req.user.id, idParam(req)));
  addAddress = async (req, res) =>
    res.created(await this.service.addAddress(req.user.id, req.body));
  updateAddress = async (req, res) =>
    res.ok(
      await this.service.updateAddress(req.user.id, idParam(req), req.body),
    );
  removeAddress = async (req, res) => {
    await this.service.removeAddress(req.user.id, idParam(req));
    res.noContent();
  };
  customers = async (req, res) => {
    const r = await this.service.listCustomers(req.query);
    res.paginated(r.items, r.meta);
  };
  customer = async (req, res) =>
    res.ok(await this.service.customerProfile(idParam(req)));
}
