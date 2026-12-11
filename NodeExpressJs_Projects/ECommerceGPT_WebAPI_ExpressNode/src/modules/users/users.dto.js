export const userDto = (u) =>
  u && {
    id: u.id,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    phone: u.phone,
    avatarUrl: u.avatarUrl,
    status: u.status,
    emailVerified: u.emailVerified,
    roles: (u.roles ?? []).map((r) => r.name),
    lastLoginAt: u.lastLoginAt,
    createdAt: u.createdAt,
  };
export const addressDto = (a) => ({
  id: a.id,
  label: a.label,
  fullName: a.fullName,
  phone: a.phone,
  line1: a.line1,
  line2: a.line2,
  city: a.city,
  state: a.state,
  postalCode: a.postalCode,
  country: a.country,
  isDefault: a.isDefault,
});
export const roleDto = (r) => ({
  id: r.id,
  name: r.name,
  description: r.description,
  permissions: (r.permissions ?? []).map((p) => p.name),
});
