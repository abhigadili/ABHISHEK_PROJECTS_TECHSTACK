from datetime import timedelta

import pytest

from app.core.exceptions import AppError
from app.services.train_service import TrainService
from app.utils.datetime_utils import local_today


def test_search_returns_classes_with_fares(db):
    r = TrainService(db).search("NDLS", "BCT", local_today() + timedelta(days=5))
    assert r.count >= 1 and r.inventory_source == "SIMULATED_LOCAL_INVENTORY"
    assert all(c.fare > 0 for t in r.results for c in t.classes)


def test_same_station_rejected(db):
    with pytest.raises(AppError):
        TrainService(db).search("NDLS", "NDLS", local_today() + timedelta(days=5))


def test_past_and_far_future_dates_rejected(db):
    with pytest.raises(AppError):
        TrainService(db).search("NDLS", "BCT", local_today() - timedelta(days=1))
    with pytest.raises(AppError):
        TrainService(db).search("NDLS", "BCT", local_today() + timedelta(days=400))


def test_station_lookup(db):
    assert any(s.code == "NDLS" for s in TrainService(db).stations("delhi"))
