/** User, role/permission (RBAC), address and customer management. */
import bcrypt from "bcrypt";
import {
  ConflictError,
  BusinessRuleError,
  NotFoundError,
  ForbiddenError,
} from "../../errors/AppError.js";
import { ROLES, PERMISSIONS } from "../../constants/index.js";
import { userDto, addressDto, roleDto } from "./users.dto.js";

export class UserService {
  constructor({
    userRepo,
    addressRepo,
    models,
    auditService,
    orderService,
    storage,
  }) {
    this.users = userRepo;
    this.addresses = addressRepo;
    this.m = models.user;
    this.audit = auditService;
    this.orders = orderService;
    this.storage = storage;
  }

  async list(q) {
    const r = await this.users.search(q);
    return { items: r.items.map(userDto), meta: r.meta };
  }
  async get(id) {
    const u = await this.users.findByIdWithRoles(id);
    if (!u) throw new NotFoundError("User not found");
    return userDto(u);
  }
  async create(input, actor) {
    if (await this.users.exists({ email: input.email }))
      throw new ConflictError("An account with this e-mail already exists");
    const u = await this.users.transaction(async (t) => {
      const x = await this.users.create(
        {
          ...input,
          roles: undefined,
          passwordHash: await bcrypt.hash(input.password, 11),
          emailVerified: true,
        },
        { transaction: t },
      );
      await this.users.setRoles(x, input.roles, { transaction: t });
      return x;
    });
    await this.audit.record({
      actor,
      action: "user.create",
      entity: "user",
      entityId: u.id,
      changes: { roles: input.roles },
    });
    return this.get(u.id);
  }
  async updateProfile(userId, input) {
    const u = await this.users.getById(userId, {}, "User");
    await u.update(input);
    return this.get(userId);
  }
  async setAvatar(userId, file) {
    const stored = await this.storage.save(file, { folder: "avatars" });
    await this.users.model.update(
      { avatarUrl: stored.url },
      { where: { id: userId } },
    );
    return { avatarUrl: stored.url };
  }
  async setStatus(id, status, actor) {
    if (id === actor.id)
      throw new BusinessRuleError("You cannot change your own status");
    const u = await this.users.getById(id, {}, "User");
    await u.update({ status });
    await this.audit.record({
      actor,
      action: `user.${status}`,
      entity: "user",
      entityId: id,
    });
    return this.get(id);
  }
  async setRoles(id, roles, actor) {
    const u = await this.users.getById(id, {}, "User");
    if (id === actor.id && !roles.includes(ROLES.ADMIN))
      throw new BusinessRuleError("You cannot remove your own admin role");
    const found = await this.users.setRoles(u, roles);
    if (found.length !== roles.length)
      throw new BusinessRuleError("One or more roles do not exist");
    await this.audit.record({
      actor,
      action: "user.roles_changed",
      entity: "user",
      entityId: id,
      changes: { roles },
    });
    return this.get(id);
  }
  async remove(id, actor) {
    if (id === actor.id)
      throw new BusinessRuleError("You cannot delete your own account");
    const u = await this.users.getById(id, {}, "User");
    await u.destroy();
    await this.audit.record({
      actor,
      action: "user.delete",
      entity: "user",
      entityId: id,
    });
  }

  // ---- RBAC
  async listRoles() {
    return (await this.users.rolesWithPermissions()).map(roleDto);
  }
  listPermissions() {
    return PERMISSIONS;
  }
  async createRole({ name, description, permissions }, actor) {
    if (await this.m.Role.findOne({ where: { name } }))
      throw new ConflictError("Role already exists");
    const role = await this.m.Role.create({ name, description });
    await this.#setPerms(role, permissions);
    await this.audit.record({
      actor,
      action: "role.create",
      entity: "role",
      entityId: role.id,
      changes: { permissions },
    });
    return roleDto(await this.#role(role.id));
  }
  async setRolePermissions(roleId, permissions, actor) {
    const role = await this.m.Role.findByPk(roleId);
    if (!role) throw new NotFoundError("Role not found");
    if (role.name === ROLES.ADMIN)
      throw new BusinessRuleError("The admin role always has every permission");
    await this.#setPerms(role, permissions);
    await this.audit.record({
      actor,
      action: "role.permissions_changed",
      entity: "role",
      entityId: roleId,
      changes: { permissions },
    });
    return roleDto(await this.#role(roleId));
  }
  async #setPerms(role, names) {
    const rows = await Promise.all(
      names.map((n) =>
        this.m.Permission.findOrCreate({ where: { name: n } }).then(([p]) => p),
      ),
    );
    await role.setPermissions(rows);
  }
  #role(id) {
    return this.m.Role.findByPk(id, {
      include: [
        {
          model: this.m.Permission,
          as: "permissions",
          through: { attributes: [] },
        },
      ],
    });
  }

  // ---- addresses
  async listAddresses(userId) {
    return (await this.addresses.forUser(userId)).map(addressDto);
  }
  async addAddress(userId, input) {
    return this.addresses.transaction(async (t) => {
      const first =
        (await this.addresses.count({ userId }, { transaction: t })) === 0;
      const makeDefault = input.isDefault || first;
      if (makeDefault)
        await this.addresses.model.update(
          { isDefault: false },
          { where: { userId }, transaction: t },
        );
      return addressDto(
        await this.addresses.create(
          { ...input, userId, isDefault: makeDefault },
          { transaction: t },
        ),
      );
    });
  }
  async #own(userId, id) {
    const a = await this.addresses.findOne({ id, userId });
    if (!a) throw new NotFoundError("Address not found");
    return a;
  }
  async updateAddress(userId, id, input) {
    const a = await this.#own(userId, id);
    await this.addresses.transaction(async (t) => {
      if (input.isDefault)
        await this.addresses.model.update(
          { isDefault: false },
          { where: { userId }, transaction: t },
        );
      await a.update(input, { transaction: t });
    });
    return addressDto(await a.reload());
  }
  async removeAddress(userId, id) {
    const a = await this.#own(userId, id);
    await a.destroy();
    if (a.isDefault) {
      const n = await this.addresses.findOne({ userId });
      if (n) await n.update({ isDefault: true });
    }
  }
  async getAddress(userId, id) {
    return addressDto(await this.#own(userId, id));
  }

  // ---- customers (staff view): profile + purchase history
  async listCustomers(q) {
    const r = await this.users.search({ ...q, role: ROLES.CUSTOMER });
    return { items: r.items.map(userDto), meta: r.meta };
  }
  async customerProfile(id) {
    const u = await this.users.findByIdWithRoles(id);
    if (!u) throw new NotFoundError("Customer not found");
    const [addresses, history] = await Promise.all([
      this.listAddresses(id),
      this.orders.purchaseSummary(id),
    ]);
    return { ...userDto(u), addresses, purchases: history };
  }
}
