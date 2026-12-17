"""Role based access control. The matrix below is seeded into roles/permissions/role_permissions;
checks read the database (cached briefly) so administrators can inspect what a role may do."""
from __future__ import annotations

import time

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.enums import RoleName
from app.models.role import Permission, Role, RolePermission

PERMISSION_DESCRIPTIONS: dict[str, str] = {
    "admin:dashboard": "View the admin dashboard and analytics",
    "user:read": "View any user",
    "user:manage": "Edit, activate and deactivate users",
    "role:assign_staff": "Assign customer / support / operator / hotel-manager roles",
    "role:manage": "Assign any role including ADMIN and SUPER_ADMIN, view role matrix",
    "catalog:trains": "Create and edit trains, stations and classes",
    "catalog:transport": "Create and edit buses, bus operators, airlines and flights (own entities for operators)",
    "catalog:hotels_all": "Create and edit any hotel",
    "catalog:hotels_own": "Edit hotels owned by the user",
    "inventory:manage": "Manage seat/room inventory and availability",
    "pricing:manage": "Manage fares, room prices and platform fee settings",
    "coupon:manage": "Manage coupons and offers",
    "booking:read_all": "View every booking and order",
    "booking:read_scoped": "View bookings of own hotels / operators",
    "booking:cancel_any": "Cancel bookings on behalf of customers",
    "payment:read_all": "View all payments",
    "refund:read_all": "View all refunds",
    "refund:manage": "Retry, reverse and reconcile refunds",
    "report:view": "View and export reports",
    "audit:view": "View audit logs",
    "review:moderate": "Remove inappropriate reviews",
    "hotel:checkin": "Mark hotel guests as checked in / out",
}

_ALL = set(PERMISSION_DESCRIPTIONS)

ROLE_PERMISSIONS: dict[str, set[str]] = {
    RoleName.SUPER_ADMIN: set(_ALL),
    RoleName.ADMIN: _ALL - {"role:manage"},
    RoleName.CUSTOMER: set(),
    RoleName.SUPPORT_AGENT: {"user:read", "booking:read_all", "booking:cancel_any", "payment:read_all", "refund:read_all", "review:moderate", "hotel:checkin"},
    RoleName.TRAVEL_OPERATOR: {"catalog:transport", "inventory:manage", "pricing:manage", "booking:read_scoped", "report:view"},
    RoleName.HOTEL_MANAGER: {"catalog:hotels_own", "inventory:manage", "pricing:manage", "booking:read_scoped", "hotel:checkin", "report:view"},
}

ROLE_DESCRIPTIONS = {
    RoleName.SUPER_ADMIN: "Full control including role management",
    RoleName.ADMIN: "Platform administration",
    RoleName.CUSTOMER: "Regular traveller",
    RoleName.SUPPORT_AGENT: "Customer support",
    RoleName.TRAVEL_OPERATOR: "Bus operator / airline manager",
    RoleName.HOTEL_MANAGER: "Hotel owner or manager",
}

STAFF_ASSIGNABLE = {RoleName.CUSTOMER, RoleName.SUPPORT_AGENT, RoleName.TRAVEL_OPERATOR, RoleName.HOTEL_MANAGER}

_cache: dict[str, tuple[float, set[str]]] = {}
_TTL = 30.0


def invalidate_cache() -> None:
    _cache.clear()


def permissions_for_roles(db: Session, role_names: list[str]) -> set[str]:
    codes: set[str] = set()
    missing = []
    now = time.monotonic()
    for name in role_names:
        hit = _cache.get(name)
        if hit and now - hit[0] < _TTL:
            codes |= hit[1]
        else:
            missing.append(name)
    if missing:
        rows = db.execute(
            select(Role.name, Permission.code)
            .join(RolePermission, RolePermission.role_id == Role.id)
            .join(Permission, Permission.id == RolePermission.permission_id)
            .where(Role.name.in_(missing))
        ).all()
        found: dict[str, set[str]] = {n: set() for n in missing}
        for role_name, code in rows:
            found[role_name].add(code)
        for name, perms in found.items():
            _cache[name] = (now, perms)
            codes |= perms
    return codes


def sync_roles_and_permissions(db: Session) -> None:
    """Idempotent: makes the database match ROLE_PERMISSIONS (adds missing rows, removes stale links)."""
    perms = {p.code: p for p in db.scalars(select(Permission))}
    for code, desc in PERMISSION_DESCRIPTIONS.items():
        if code not in perms:
            perms[code] = Permission(code=code, description=desc)
            db.add(perms[code])
    roles = {r.name: r for r in db.scalars(select(Role))}
    for name in RoleName:
        if name.value not in roles:
            roles[name.value] = Role(name=name.value, description=ROLE_DESCRIPTIONS[name])
            db.add(roles[name.value])
    db.flush()
    existing = {(rp.role_id, rp.permission_id) for rp in db.scalars(select(RolePermission))}
    wanted = {(roles[r.value].id, perms[c].id) for r, codes in ROLE_PERMISSIONS.items() for c in codes}
    for role_id, perm_id in wanted - existing:
        db.add(RolePermission(role_id=role_id, permission_id=perm_id))
    for role_id, perm_id in existing - wanted:
        db.query(RolePermission).filter_by(role_id=role_id, permission_id=perm_id).delete()
    db.flush()
    invalidate_cache()


def user_has(db: Session, user, *codes: str) -> bool:
    """True when the user holds ANY of the permissions (through any of their roles)."""
    return bool(permissions_for_roles(db, user.role_names) & set(codes))
