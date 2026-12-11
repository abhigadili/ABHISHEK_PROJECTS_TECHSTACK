import { BaseRepository, Op } from "../../repositories/BaseRepository.js";

export class UserRepository extends BaseRepository {
  constructor(m) {
    super(m.User);
    this.m = m;
  }
  withRoles(opts = {}) {
    return {
      include: [
        {
          model: this.m.Role,
          as: "roles",
          through: { attributes: [] },
          include: [
            {
              model: this.m.Permission,
              as: "permissions",
              through: { attributes: [] },
            },
          ],
        },
      ],
      ...opts,
    };
  }
  findByEmail(email, opts = {}) {
    return this.model.findOne({ where: { email }, ...this.withRoles(opts) });
  }
  findByIdWithRoles(id, opts = {}) {
    return this.model.findByPk(id, this.withRoles(opts));
  }
  async search({ q, status, role, page, pageSize }) {
    const where = {};
    if (status) where.status = status;
    if (q)
      where[Op.or] = [
        { email: BaseRepository.like(q) },
        { firstName: BaseRepository.like(q) },
        { lastName: BaseRepository.like(q) },
        { phone: BaseRepository.like(q) },
      ];
    const include = [
      {
        model: this.m.Role,
        as: "roles",
        through: { attributes: [] },
        ...(role ? { where: { name: role }, required: true } : {}),
      },
    ];
    return this.paginate({
      where,
      include,
      page,
      pageSize,
      order: [["createdAt", "DESC"]],
      distinct: true,
    });
  }
  async setRoles(user, roleNames, opts = {}) {
    const roles = await this.m.Role.findAll({
      where: { name: roleNames },
      ...opts,
    });
    await user.setRoles(roles, opts);
    return roles;
  }
  async idsByRole(name) {
    const rows = await this.m.UserRole.sequelize.query(
      "SELECT ur.user_id FROM user_roles ur JOIN roles r ON r.id = ur.role_id WHERE r.name = :name",
      { replacements: { name }, type: "SELECT" },
    );
    return rows.map((r) => r.user_id);
  }
  roleByName(name, opts = {}) {
    return this.m.Role.findOne({ where: { name }, ...opts });
  }
  rolesWithPermissions() {
    return this.m.Role.findAll({
      include: [
        {
          model: this.m.Permission,
          as: "permissions",
          through: { attributes: [] },
        },
      ],
      order: [["name", "ASC"]],
    });
  }
  async countByRole() {
    const rows = await this.m.UserRole.sequelize.query(
      "SELECT r.name AS role, COUNT(*) AS users FROM user_roles ur JOIN roles r ON r.id = ur.role_id GROUP BY r.name",
      { type: "SELECT" },
    );
    return Object.fromEntries(rows.map((r) => [r.role, Number(r.users)]));
  }
}
export class AddressRepository extends BaseRepository {
  constructor(m) {
    super(m.Address);
  }
  forUser(userId) {
    return this.findAll(
      { userId },
      {
        order: [
          ["isDefault", "DESC"],
          ["id", "DESC"],
        ],
      },
    );
  }
}
export class SessionRepository extends BaseRepository {
  constructor(m) {
    super(m.Session);
  }
  byHash(tokenHash, opts) {
    return this.findOne({ tokenHash }, opts);
  }
  revokeFamily(familyId) {
    return this.model.update(
      { revokedAt: new Date() },
      { where: { familyId, revokedAt: null } },
    );
  }
  revokeAllForUser(userId, exceptId) {
    return this.model.update(
      { revokedAt: new Date() },
      {
        where: {
          userId,
          revokedAt: null,
          ...(exceptId ? { id: { [Op.ne]: exceptId } } : {}),
        },
      },
    );
  }
  active(userId) {
    return this.findAll(
      { userId, revokedAt: null, expiresAt: { [Op.gt]: new Date() } },
      { order: [["createdAt", "DESC"]] },
    );
  }
}
