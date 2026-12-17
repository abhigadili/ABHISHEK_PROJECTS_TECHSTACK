from __future__ import annotations

from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.core.dependencies import client_ip, get_current_user
from app.core.rate_limit import rate_limit
from app.database.session import get_db
from app.models.user import User
from app.schemas.auth import (
    ChangePasswordRequest, ForgotPasswordRequest, LoginRequest, RefreshRequest, RegisterRequest, ResetPasswordRequest, TokenResponse, VerifyEmailRequest,
)
from app.schemas.common import Message
from app.schemas.user import UserOut
from app.services.auth_service import AuthService
from app.services.user_service import user_out

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=201, dependencies=[Depends(rate_limit("register", 20, 3600))])
def register(data: RegisterRequest, request: Request, db: Session = Depends(get_db)):
    return AuthService(db).register(data, client_ip(request), request.headers.get("user-agent"))


@router.post("/login", response_model=TokenResponse, dependencies=[Depends(rate_limit("login", 15, 60))])
def login(data: LoginRequest, request: Request, db: Session = Depends(get_db)):
    return AuthService(db).login(data.email, data.password, client_ip(request), request.headers.get("user-agent"))


@router.post("/refresh", response_model=TokenResponse, dependencies=[Depends(rate_limit("refresh", 60, 60))])
def refresh(data: RefreshRequest, request: Request, db: Session = Depends(get_db)):
    return AuthService(db).refresh(data.refresh_token, client_ip(request), request.headers.get("user-agent"))


@router.post("/logout", response_model=Message)
def logout(data: RefreshRequest | None = None, db: Session = Depends(get_db)):
    AuthService(db).logout(data.refresh_token if data else None)
    return Message(message="Signed out.")


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return user_out(db, user)


@router.post("/forgot-password", response_model=Message, dependencies=[Depends(rate_limit("forgot", 5, 3600))])
def forgot_password(data: ForgotPasswordRequest, db: Session = Depends(get_db)):
    AuthService(db).forgot_password(data.email, data.frontend)
    return Message(message="If an account exists for this email, a reset link has been sent.")


@router.post("/reset-password", response_model=Message, dependencies=[Depends(rate_limit("reset", 10, 3600))])
def reset_password(data: ResetPasswordRequest, db: Session = Depends(get_db)):
    AuthService(db).reset_password(data.token, data.new_password)
    return Message(message="Password updated. You can now sign in.")


@router.post("/change-password", response_model=Message)
def change_password(data: ChangePasswordRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    AuthService(db).change_password(user, data.current_password, data.new_password)
    return Message(message="Password changed. Other sessions have been signed out.")


@router.post("/verify-email", response_model=Message)
def verify_email(data: VerifyEmailRequest, db: Session = Depends(get_db)):
    AuthService(db).verify_email(data.token)
    return Message(message="Email verified.")


@router.post("/resend-verification", response_model=Message, dependencies=[Depends(rate_limit("resend", 5, 3600))])
def resend_verification(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    AuthService(db).resend_verification(user)
    return Message(message="If your email is not verified yet, a new link has been sent.")
