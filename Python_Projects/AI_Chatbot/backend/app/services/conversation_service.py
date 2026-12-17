from app.core.config import settings
from app.core.exceptions import NotFoundError
from app.models.conversation import Conversation
from app.repositories.conversation_repository import ConversationRepository
from app.schemas.conversation import DEFAULT_TITLE, ConversationCreate, ConversationUpdate


class ConversationService:
    def __init__(self, conversations: ConversationRepository):
        self.conversations = conversations

    def get_owned(self, conversation_id: int, user_id: int) -> Conversation:
        """404 (not 403) for other users' conversations so ids cannot be probed."""
        conv = self.conversations.get_for_user(conversation_id, user_id)
        if conv is None:
            raise NotFoundError("Conversation not found", code="conversation_not_found")
        return conv

    def create(self, user_id: int, data: ConversationCreate) -> Conversation:
        model = data.model_name or settings.openai_model
        if model not in settings.model_list:
            model = settings.openai_model
        title = (data.title or "").strip() or DEFAULT_TITLE
        return self.conversations.create(user_id, title, model)

    def list(self, user_id: int, skip: int, limit: int):
        return self.conversations.list_for_user(user_id, skip, limit)

    def rename(self, conversation_id: int, user_id: int, data: ConversationUpdate) -> Conversation:
        conv = self.get_owned(conversation_id, user_id)
        return self.conversations.update(conv, title=data.title)

    def delete(self, conversation_id: int, user_id: int) -> None:
        self.conversations.delete(self.get_owned(conversation_id, user_id))


