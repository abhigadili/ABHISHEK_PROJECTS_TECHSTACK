"""Idempotent demo data loader. Everything it creates is SIMULATED demonstration inventory (no real operator, airline or hotel data).

Usage: python -m scripts.seed_data [--only trains buses flights hotels common]
"""
from __future__ import annotations

import argparse
import importlib

from app.database.session import SessionLocal
from app.services.auth_service import ensure_roles_seeded
from scripts.seed import common_seed
from scripts.seed.train_seed import seed_trains

MODULES = {"buses": ("scripts.seed.bus_seed", "seed_buses"), "flights": ("scripts.seed.flight_seed", "seed_flights"), "hotels": ("scripts.seed.hotel_seed", "seed_hotels")}


def run(db, only: set[str] | None = None) -> dict:
    ensure_roles_seeded(db)
    report: dict = {}
    wanted = lambda name: only is None or name in only  # noqa: E731
    if wanted("common"):
        common_seed.seed_settings(db)
        db.commit()
    if wanted("trains"):
        report["trains"] = seed_trains(db)
        db.commit()
    for name, (module, func) in MODULES.items():
        if wanted(name):
            try:
                fn = getattr(importlib.import_module(module), func)
            except ModuleNotFoundError:
                report[name] = "module not available"
                continue
            report[name] = fn(db)
            db.commit()
    if wanted("common"):
        report["offers"] = common_seed.seed_coupons_and_offers(db)
        db.commit()
    return report


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--only", nargs="*", choices=["common", "trains", *MODULES])
    args = p.parse_args()
    with SessionLocal() as db:
        for key, value in run(db, set(args.only) if args.only else None).items():
            print(f"{key}: {value}")


if __name__ == "__main__":
    main()
