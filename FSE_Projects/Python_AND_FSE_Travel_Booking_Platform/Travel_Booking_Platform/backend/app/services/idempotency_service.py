"""Idempotency keys: the same (user, scope, key) always resolves to the same resource; a different payload is rejected."""
from __future__ import annotations

import hashlib
import json

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError
from app.models.payment import PaymentIdempotencyKey
from app.utils.datetime_utils import utcnow


def fingerprint(payload: dict) -> str:
    return hashlib.sha256(json.dumps(payload, sort_keys=True, default=str).encode()).hexdigest()


class IdempotencyService:
    def __init__(self, db: Session):
        self.db = db

    def begin(self, user_id: int, scope: str, key: str | None, payload: dict) -> tuple[PaymentIdempotencyKey | None, int | None]:
        """Returns (record, existing_resource_id). With no key nothing is recorded. A concurrent duplicate waits on the
        unique index and then sees the committed record."""
        if not key:
            return None, None
        request_hash = fingerprint(payload)
        record = PaymentIdempotencyKey(user_id=user_id, scope=scope, idem_key=key, request_hash=request_hash, created_at=utcnow())
        try:
            with self.db.begin_nested():
                self.db.add(record)
                self.db.flush()
            return record, None
        except IntegrityError:
            existing = self.db.scalar(select(PaymentIdempotencyKey).where(
                PaymentIdempotencyKey.user_id == user_id, PaymentIdempotencyKey.scope == scope, PaymentIdempotencyKey.idem_key == key))
            if existing is None:
                raise
            if existing.request_hash != request_hash:
                raise ConflictError("This idempotency key was already used with a different request.", code="idempotency_key_reused") from None
            if existing.resource_id is None:
                raise ConflictError("A request with this idempotency key is still being processed.", code="request_in_progress") from None
            return None, existing.resource_id

    @staticmethod
    def finish(record: PaymentIdempotencyKey | None, resource_id: int) -> None:
        if record is not None:
            record.resource_id = resource_id
