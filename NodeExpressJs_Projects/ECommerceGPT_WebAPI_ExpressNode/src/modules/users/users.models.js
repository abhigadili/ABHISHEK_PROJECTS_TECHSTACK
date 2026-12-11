/** ecommerce_gpt_user_db: users, roles, permissions, role_permissions, user_roles, addresses, sessions + seller_profiles, notifications, action_tokens */
import {
  T,
  S,
  req,
  opt,
  bool,
  json,
  define,
} from "../../config/modelHelpers.js";
export function initUserModels(sq) {
  const User = define(
    sq,
    "User",
    "users",
    {
      email: req(S(190), { unique: true }),
      phone: opt(S(20)),
      passwordHash: req(S(100)),
      firstName: req(S(80)),
      lastName: opt(S(80)),
      avatarUrl: opt(S(500)),
      status: req(T.ENUM("active", "blocked", "pending"), {
        defaultValue: "active",
      }),
      emailVerified: bool(false),
      lastLoginAt: opt(T.DATE),
      failedLogins: req(T.INTEGER, { defaultValue: 0 }),
      lockedUntil: opt(T.DATE),
      preferences: json({}),
    },
    { paranoid: true, indexes: [{ fields: ["status"] }] },
  );
  const Role = define(
    sq,
    "Role",
    "roles",
    { name: req(S(40), { unique: true }), description: opt(S(200)) },
    { timestamps: false },
  );
  const Permission = define(
    sq,
    "Permission",
    "permissions",
    { name: req(S(80), { unique: true }), description: opt(S(200)) },
    { timestamps: false },
  );
  const RolePermission = define(
    sq,
    "RolePermission",
    "role_permissions",
    {},
    { timestamps: false },
  );
  const UserRole = define(
    sq,
    "UserRole",
    "user_roles",
    {},
    { timestamps: false },
  );
  const Address = define(
    sq,
    "Address",
    "addresses",
    {
      userId: req(T.INTEGER),
      label: opt(S(40)),
      fullName: req(S(120)),
      phone: opt(S(20)),
      line1: req(S(200)),
      line2: opt(S(200)),
      city: req(S(80)),
      state: req(S(80)),
      postalCode: req(S(12)),
      country: req(S(60), { defaultValue: "India" }),
      isDefault: bool(false),
    },
    { indexes: [{ fields: ["user_id"] }] },
  );
  const Session = define(
    sq,
    "Session",
    "sessions",
    {
      userId: req(T.INTEGER),
      tokenHash: req(S(64), { unique: true }),
      familyId: req(S(40)),
      userAgent: opt(S(300)),
      ip: opt(S(64)),
      expiresAt: req(T.DATE),
      revokedAt: opt(T.DATE),
      replacedBy: opt(S(64)),
    },
    { indexes: [{ fields: ["user_id"] }, { fields: ["family_id"] }] },
  );
  const SellerProfile = define(sq, "SellerProfile", "seller_profiles", {
    userId: req(T.INTEGER, { unique: true }),
    businessName: req(S(160)),
    gstin: opt(S(20)),
    pan: opt(S(12)),
    state: req(S(80), { defaultValue: "Karnataka" }),
    city: opt(S(80)),
    description: opt(T.TEXT),
    status: req(T.ENUM("pending", "approved", "rejected", "suspended"), {
      defaultValue: "pending",
    }),
    commissionPct: req(T.DECIMAL(5, 2), { defaultValue: 10 }),
    approvedBy: opt(T.INTEGER),
    approvedAt: opt(T.DATE),
    rejectionReason: opt(S(300)),
  });
  const Notification = define(
    sq,
    "Notification",
    "notifications",
    {
      userId: req(T.INTEGER),
      channel: req(T.ENUM("in_app", "email", "sms", "push"), {
        defaultValue: "in_app",
      }),
      type: req(S(60)),
      title: req(S(200)),
      body: opt(T.TEXT),
      data: json(),
      status: req(T.ENUM("queued", "sent", "failed", "read"), {
        defaultValue: "sent",
      }),
      readAt: opt(T.DATE),
    },
    { indexes: [{ fields: ["user_id", "created_at"] }] },
  );
  const ActionToken = define(sq, "ActionToken", "action_tokens", {
    userId: req(T.INTEGER),
    type: req(T.ENUM("verify_email", "reset_password")),
    tokenHash: req(S(64), { unique: true }),
    expiresAt: req(T.DATE),
    usedAt: opt(T.DATE),
  });

  Role.belongsToMany(Permission, {
    through: RolePermission,
    foreignKey: "roleId",
    otherKey: "permissionId",
    as: "permissions",
  });
  Permission.belongsToMany(Role, {
    through: RolePermission,
    foreignKey: "permissionId",
    otherKey: "roleId",
  });
  User.belongsToMany(Role, {
    through: UserRole,
    foreignKey: "userId",
    otherKey: "roleId",
    as: "roles",
  });
  Role.belongsToMany(User, {
    through: UserRole,
    foreignKey: "roleId",
    otherKey: "userId",
  });
  User.hasMany(Address, {
    foreignKey: "userId",
    as: "addresses",
    onDelete: "CASCADE",
  });
  Address.belongsTo(User, { foreignKey: "userId" });
  User.hasMany(Session, { foreignKey: "userId", onDelete: "CASCADE" });
  User.hasOne(SellerProfile, {
    foreignKey: "userId",
    as: "sellerProfile",
    onDelete: "CASCADE",
  });
  SellerProfile.belongsTo(User, { foreignKey: "userId" });
  return {
    User,
    Role,
    Permission,
    RolePermission,
    UserRole,
    Address,
    Session,
    SellerProfile,
    Notification,
    ActionToken,
  };
}
