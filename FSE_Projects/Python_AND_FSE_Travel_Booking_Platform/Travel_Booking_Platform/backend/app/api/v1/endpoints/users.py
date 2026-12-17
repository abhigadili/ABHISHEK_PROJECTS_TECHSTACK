from __future__ import annotations

from fastapi import APIRouter, Depends, File, UploadFile
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database.session import get_db
from app.models.user import User
from app.schemas.common import Message
from app.schemas.user import PaymentPreferences, ProfileOut, ProfileUpdate, SavedPassengerIn, SavedPassengerOut, TravelPreferences
from app.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me", response_model=ProfileOut)
def get_profile(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return UserService(db).profile(user)


@router.put("/me", response_model=ProfileOut)
def update_profile(data: ProfileUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return UserService(db).update_profile(user, data)


@router.put("/me/travel-preferences", response_model=ProfileOut)
def update_travel_preferences(data: TravelPreferences, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return UserService(db).update_travel_preferences(user, data)


@router.put("/me/payment-preferences", response_model=ProfileOut)
def update_payment_preferences(data: PaymentPreferences, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return UserService(db).update_payment_preferences(user, data)


@router.post("/me/profile-picture", response_model=ProfileOut)
def upload_picture(file: UploadFile = File(...), user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return UserService(db).set_picture(user, file)


@router.delete("/me/profile-picture", response_model=ProfileOut)
def delete_picture(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return UserService(db).remove_picture(user)


@router.get("/me/passengers", response_model=list[SavedPassengerOut])
def list_passengers(kind: str | None = None, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return UserService(db).list_passengers(user, kind)


@router.post("/me/passengers", response_model=SavedPassengerOut, status_code=201)
def add_passenger(data: SavedPassengerIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return UserService(db).add_passenger(user, data)


@router.put("/me/passengers/{passenger_id}", response_model=SavedPassengerOut)
def update_passenger(passenger_id: int, data: SavedPassengerIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return UserService(db).update_passenger(user, passenger_id, data)


@router.delete("/me/passengers/{passenger_id}", response_model=Message)
def delete_passenger(passenger_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    UserService(db).delete_passenger(user, passenger_id)
    return Message(message="Passenger removed.")
