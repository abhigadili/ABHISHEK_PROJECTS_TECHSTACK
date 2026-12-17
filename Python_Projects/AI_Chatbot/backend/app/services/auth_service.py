from app.core.exceptions import AuthenticationError, ConflictError
from app.core.security import create_access_token, hash_password, verify_password
from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse
from app.schemas.user import UserOut
from app.utils.logger import get_logger

logger = get_logger(__name__)

# Hash used to keep login timing similar when the e-mail does not exist.
_DUMMY_HASH = hash_password("dummy-password-for-timing")


class AuthService:
    def __init__(self, users: UserRepository):
        self.users = users

    def _token_response(self, user: User) -> TokenResponse:
        token, expires_in = create_access_token(user.id)
        return TokenResponse(access_token=token, expires_in=expires_in, user=UserOut.model_validate(user))

    def register(self, data: RegisterRequest) -> TokenResponse:
        if self.users.get_by_email(data.email):
            raise ConflictError("An account with this email already exists", code="email_taken")
        if self.users.get_by_username(data.username):
            raise ConflictError("This username is already taken", code="username_taken")
        user = self.users.create(data.username, data.email, hash_password(data.password))
        logger.info("user_registered", extra={"user_id": user.id})
        return self._token_response(user)

    def login(self, data: LoginRequest) -> TokenResponse:
        user = self.users.get_by_email(data.email)
        valid = verify_password(data.password, user.password_hash if user else _DUMMY_HASH)
        if not user or not valid:
            raise AuthenticationError("Incorrect email or password", code="invalid_credentials")
        if not user.is_active:
            raise AuthenticationError("This account is disabled", code="inactive_user")
        return self._token_response(user)
