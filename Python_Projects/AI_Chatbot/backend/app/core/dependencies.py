"""FastAPI dependencies: wiring of repositories/services and the authenticated user."""
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.exceptions import AuthenticationError
from app.core.security import decode_access_token
from app.database.connection import get_db
from app.models.user import User
from app.repositories.chat_repository import ChatRepository
from app.repositories.conversation_repository import ConversationRepository
from app.repositories.user_repository import UserRepository
from app.services.auth_service import AuthService
from app.services.chat_service import ChatService
from app.services.conversation_service import ConversationService
from app.services.openai_service import openai_service

bearer_scheme = HTTPBearer(auto_error=False)  # auto_error=False -> we return our own 401 body


def get_auth_service(db: Session = Depends(get_db)) -> AuthService:
    return AuthService(UserRepository(db))


def get_conversation_service(db: Session = Depends(get_db)) -> ConversationService:
    return ConversationService(ConversationRepository(db))


def get_chat_service(
    convs: ConversationService = Depends(get_conversation_service), db: Session = Depends(get_db)
) -> ChatService:
    return ChatService(convs, ChatRepository(db), openai_service)


def get_current_user(
    creds: HTTPAuthorizationCredentials | None = Depends(bearer_scheme), db: Session = Depends(get_db)
) -> User:
    if creds is None or creds.scheme.lower() != "bearer":
        raise AuthenticationError("Not authenticated", code="not_authenticated")
    user = UserRepository(db).get(decode_access_token(creds.credentials))
    if user is None or not user.is_active:
        raise AuthenticationError("User no longer exists or is disabled", code="invalid_token")
    return user
