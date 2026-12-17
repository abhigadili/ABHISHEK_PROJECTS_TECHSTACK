from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user, get_optional_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.common import Message, Page
from app.schemas.engagement import (
    NotificationOut, RatingSummary, ReviewIn, ReviewOut, ReviewUpdate, SearchHistoryOut, UnreadCount, WishlistIn, WishlistOut,
)
from app.services import engagement_service as eng
from app.services.notification_service import NotificationService
from app.services.review_service import TARGET_MODELS, ReviewService
from app.utils.pagination import PageParams, page_of, paginate

router = APIRouter(tags=["Notifications, Reviews & Wishlist"])


# ---- notifications
@router.get("/notifications", response_model=Page[NotificationOut])
def notifications(unread_only: bool = False, params: PageParams = Depends(), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows, total = paginate(db, NotificationService(db).list_for_user(user.id, unread_only), params)
    return page_of([NotificationOut.model_validate(n) for n in rows], total, params)


@router.get("/notifications/unread-count", response_model=UnreadCount)
def unread_count(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return UnreadCount(unread=NotificationService(db).unread_count(user.id))


@router.post("/notifications/read-all", response_model=Message)
def read_all(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    n = NotificationService(db).mark_all_read(user.id)
    return Message(message=f"{n} notification(s) marked as read.")


@router.post("/notifications/{notification_id}/read", response_model=NotificationOut)
def read_one(notification_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return NotificationService(db).mark_read(user.id, notification_id)


@router.delete("/notifications/{notification_id}", response_model=Message)
def delete_notification(notification_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    NotificationService(db).delete(user.id, notification_id)
    return Message(message="Notification deleted.")


# ---- reviews
@router.post("/reviews", response_model=ReviewOut, status_code=201)
def create_review(data: ReviewIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return ReviewOut.model_validate(ReviewService(db).create(user, data))


@router.get("/reviews/mine", response_model=Page[ReviewOut])
def my_reviews(params: PageParams = Depends(), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows, total = paginate(db, ReviewService(db).mine(user), params)
    return page_of([ReviewOut.model_validate(r) for r in rows], total, params)


@router.get("/reviews/{target_type}/{target_id}", response_model=list[ReviewOut])
def target_reviews(target_type: Literal["TRAIN", "BUS_OPERATOR", "AIRLINE", "HOTEL"], target_id: int, user: User | None = Depends(get_optional_user), db: Session = Depends(get_db)):
    return ReviewService(db).for_target(target_type, target_id, user)


@router.get("/reviews/{target_type}/{target_id}/summary", response_model=RatingSummary)
def target_summary(target_type: Literal["TRAIN", "BUS_OPERATOR", "AIRLINE", "HOTEL"], target_id: int, db: Session = Depends(get_db)):
    return ReviewService(db).summary(target_type, target_id)


@router.put("/reviews/{review_id}", response_model=ReviewOut)
def update_review(review_id: int, data: ReviewUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return ReviewOut.model_validate(ReviewService(db).update(user, review_id, data))


@router.delete("/reviews/{review_id}", response_model=Message)
def delete_review(review_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    ReviewService(db).delete(user, review_id)
    return Message(message="Review removed.")


# ---- search history + wishlist
@router.get("/users/me/search-history", response_model=list[SearchHistoryOut])
def search_history(category: Literal["TRAIN", "BUS", "FLIGHT", "HOTEL"] | None = None, limit: int = Query(15, ge=1, le=30), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return eng.list_history(db, user.id, category, limit)


@router.delete("/users/me/search-history", response_model=Message)
def clear_search_history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    eng.clear_history(db, user.id)
    return Message(message="Search history cleared.")


@router.get("/users/me/wishlist", response_model=list[WishlistOut])
def wishlist(item_type: str | None = Query(None, max_length=20), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return eng.list_wishlist(db, user.id, item_type)


@router.post("/users/me/wishlist", response_model=WishlistOut, status_code=201)
def add_wishlist(data: WishlistIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return eng.add_wishlist(db, user.id, data.item_type, data.ref_key, data.label, data.meta)


@router.delete("/users/me/wishlist/{item_id}", response_model=Message)
def remove_wishlist(item_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    eng.remove_wishlist(db, user.id, item_id)
    return Message(message="Removed from wishlist.")
