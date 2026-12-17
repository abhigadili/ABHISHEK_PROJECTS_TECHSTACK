from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, ForbiddenError, NotFoundError
from app.core.permissions import user_has
from app.models.booking import Booking
from app.models.bus import BusOperator
from app.models.flight import Airline
from app.models.hotel import Hotel
from app.models.review import Review
from app.models.train import Train
from app.models.user import User
from app.schemas.engagement import RatingSummary, ReviewIn, ReviewOut, ReviewUpdate
from app.services import audit_service
from app.services.booking_service import TICKET_STATUSES
from app.services.category import get_adapter
from app.utils.datetime_utils import utcnow

TARGET_MODELS = {"TRAIN": Train, "BUS_OPERATOR": BusOperator, "AIRLINE": Airline, "HOTEL": Hotel}


class ReviewService:
    def __init__(self, db: Session):
        self.db = db

    def create(self, user: User, data: ReviewIn) -> Review:
        booking = self.db.scalar(select(Booking).where(Booking.id == data.booking_id, Booking.user_id == user.id))
        if booking is None:
            raise NotFoundError("Booking not found", code="booking_not_found")
        end = booking.travel_end or booking.travel_start
        completed = booking.status in TICKET_STATUSES | {"REFUNDED"} and end is not None and end < utcnow() and any(p.status == "ACTIVE" for p in booking.passengers)
        if not completed:
            raise ForbiddenError("You can review a booking only after a confirmed trip or stay has been completed.", code="review_not_eligible")
        if self.db.scalar(select(Review.id).where(Review.booking_id == booking.id, Review.user_id == user.id, Review.deleted_at.is_(None))):
            raise ConflictError("You have already reviewed this booking.", code="already_reviewed")
        target_type, target_id = get_adapter(booking.category).review_target(self.db, booking)
        review = Review(user_id=user.id, booking_id=booking.id, target_type=target_type, target_id=target_id, rating=data.rating, title=data.title, comment=data.comment)
        self.db.add(review)
        self.db.flush()
        self.recompute(target_type, target_id)
        self.db.commit()
        return review

    def update(self, user: User, review_id: int, data: ReviewUpdate) -> Review:
        review = self._own(user, review_id)
        review.rating, review.title, review.comment = data.rating, data.title, data.comment
        self.db.flush()
        self.recompute(review.target_type, review.target_id)
        self.db.commit()
        return review

    def delete(self, user: User, review_id: int) -> None:
        review = self.db.get(Review, review_id)
        if review is None or review.deleted_at is not None:
            raise NotFoundError("Review not found", code="review_not_found")
        moderator = user_has(self.db, user, "review:moderate")
        if review.user_id != user.id and not moderator:
            raise NotFoundError("Review not found", code="review_not_found")
        review.deleted_at = utcnow()
        self.db.flush()
        self.recompute(review.target_type, review.target_id)
        audit_service.record(self.db, user.id, "review.delete", "review", review.id, {"moderated": review.user_id != user.id})
        self.db.commit()

    def _own(self, user: User, review_id: int) -> Review:
        review = self.db.scalar(select(Review).where(Review.id == review_id, Review.user_id == user.id, Review.deleted_at.is_(None)))
        if review is None:
            raise NotFoundError("Review not found", code="review_not_found")
        return review

    def recompute(self, target_type: str, target_id: int) -> None:
        avg, count = self.db.execute(select(func.coalesce(func.avg(Review.rating), 0), func.count()).where(Review.target_type == target_type, Review.target_id == target_id, Review.deleted_at.is_(None))).one()
        model = TARGET_MODELS.get(target_type)
        entity = self.db.get(model, target_id) if model else None
        if entity is not None:
            entity.avg_rating, entity.rating_count = round(float(avg), 2), int(count)

    def for_target(self, target_type: str, target_id: int, viewer: User | None, limit: int = 50) -> list[ReviewOut]:
        rows = self.db.execute(select(Review, User.full_name).join(User, User.id == Review.user_id).where(Review.target_type == target_type, Review.target_id == target_id, Review.deleted_at.is_(None))
                               .order_by(Review.id.desc()).limit(limit)).all()
        out = []
        for review, name in rows:
            item = ReviewOut.model_validate(review)
            first, *rest = name.split()
            item.author = f"{first} {rest[-1][0]}." if rest else first
            item.mine = bool(viewer and viewer.id == review.user_id)
            out.append(item)
        return out

    def summary(self, target_type: str, target_id: int) -> RatingSummary:
        rows = dict(self.db.execute(select(Review.rating, func.count()).where(Review.target_type == target_type, Review.target_id == target_id, Review.deleted_at.is_(None)).group_by(Review.rating)).all())
        count = sum(rows.values())
        avg = round(sum(k * v for k, v in rows.items()) / count, 2) if count else 0.0
        return RatingSummary(average=avg, count=count, distribution={i: rows.get(i, 0) for i in range(5, 0, -1)})

    def mine(self, user: User):
        return select(Review).where(Review.user_id == user.id, Review.deleted_at.is_(None)).order_by(Review.id.desc())
