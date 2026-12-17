"""Creates or updates application users (idempotent).

Usage:
  python -m scripts.create_admin --email a@example.com --name "Full Name" --password '...' --roles ADMIN [--roles SUPPORT_AGENT]
  python -m scripts.create_admin --bootstrap     # the default team accounts (see BOOTSTRAP_USERS)

Passwords are read from arguments or the BOOTSTRAP_PASSWORDS env var at runtime and never stored in source. Bootstrap accounts without an
explicit password get a random one, written once to backend/.bootstrap_credentials (git-ignored, mode 600).
"""
from __future__ import annotations

import argparse
import json
import os
import secrets
import string
import sys
from pathlib import Path

from sqlalchemy import select

from app.core.security import hash_password, validate_password_strength
from app.database.session import SessionLocal
from app.models.role import Role
from app.models.user import User, UserProfile
from app.services.auth_service import ensure_roles_seeded

CREDENTIALS_FILE = Path(__file__).resolve().parents[1] / ".bootstrap_credentials"

# email, full name, roles, env var holding an explicit password (random when unset)
BOOTSTRAP_USERS = [
    ("abhishekg@example.com", "Abhishek G", ["SUPER_ADMIN"], "ABHISHEKG_PASSWORD"),
    ("admin1@example.com", "Admin One", ["ADMIN"], None),
    ("admin2@example.com", "Admin Two", ["ADMIN"], None),
    ("support@example.com", "Support Agent", ["SUPPORT_AGENT"], None),
    ("operator@example.com", "Travel Operator", ["TRAVEL_OPERATOR"], None),
    ("hotelmanager@example.com", "Hotel Manager", ["HOTEL_MANAGER"], None),
]


def random_password() -> str:
    alphabet = string.ascii_letters + string.digits
    core = "".join(secrets.choice(alphabet) for _ in range(12))
    return f"{core}!9a"


def upsert_user(db, email: str, name: str, password: str | None, roles: list[str]) -> tuple[User, bool]:
    email = email.strip().lower()
    user = db.scalar(select(User).where(User.email == email))
    created = user is None
    if created:
        if password is None:
            raise SystemExit(f"A password is required to create {email}")
        validate_password_strength(password)
        user = User(email=email, full_name=name, password_hash=hash_password(password), is_active=True, is_email_verified=True)
        db.add(user)
        db.flush()
        db.add(UserProfile(user_id=user.id, travel_preferences={}, payment_preferences={}))
    else:
        user.full_name, user.is_active, user.is_email_verified = name or user.full_name, True, True
        user.failed_login_count, user.locked_until = 0, None
        if password:
            validate_password_strength(password)
            user.password_hash = hash_password(password)
    wanted = list(db.scalars(select(Role).where(Role.name.in_(roles))))
    if {r.name for r in wanted} != set(roles):
        raise SystemExit(f"Unknown role in {roles}")
    user.roles = wanted
    db.flush()
    return user, created


def bootstrap(db) -> dict:
    out, written = {}, {}
    for email, name, roles, env in BOOTSTRAP_USERS:
        exists = db.scalar(select(User.id).where(User.email == email))
        explicit = os.environ.get(env) if env else None
        password = explicit or (None if exists else random_password())
        _, created = upsert_user(db, email, name, password, roles)
        out[email] = "created" if created else "updated"
        if created and not explicit:
            written[email] = password
    db.commit()
    if written:
        existing = json.loads(CREDENTIALS_FILE.read_text()) if CREDENTIALS_FILE.exists() else {}
        existing.update(written)
        CREDENTIALS_FILE.write_text(json.dumps(existing, indent=2))
        CREDENTIALS_FILE.chmod(0o600)
    return out


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--bootstrap", action="store_true")
    p.add_argument("--email")
    p.add_argument("--name")
    p.add_argument("--password", default=os.environ.get("NEW_USER_PASSWORD"))
    p.add_argument("--roles", action="append", default=[])
    args = p.parse_args()
    with SessionLocal() as db:
        ensure_roles_seeded(db)
        if args.bootstrap:
            for email, state in bootstrap(db).items():
                print(f"{state:8} {email}")
            if CREDENTIALS_FILE.exists():
                print(f"Generated passwords are stored in {CREDENTIALS_FILE} (git-ignored)")
            return
        if not (args.email and args.name and args.roles):
            p.error("--email, --name and --roles are required (or use --bootstrap)")
        user, created = upsert_user(db, args.email, args.name, args.password, args.roles)
        db.commit()
        print(("created" if created else "updated"), user.email, args.roles)


if __name__ == "__main__":
    sys.exit(main())
