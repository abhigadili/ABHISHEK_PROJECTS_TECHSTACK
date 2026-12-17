from fastapi import APIRouter, Depends, Query, Response, status

from app.core.dependencies import get_conversation_service, get_current_user
from app.models.user import User
from app.schemas.conversation import ConversationCreate, ConversationList, ConversationOut, ConversationUpdate
from app.services.conversation_service import ConversationService

router = APIRouter(prefix="/conversations", tags=["Conversations"])


@router.post("", response_model=ConversationOut, status_code=status.HTTP_201_CREATED)
def create_conversation(
    data: ConversationCreate, user: User = Depends(get_current_user), svc: ConversationService = Depends(get_conversation_service)
):
    return svc.create(user.id, data)


@router.get("", response_model=ConversationList)
def list_conversations(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    user: User = Depends(get_current_user),
    svc: ConversationService = Depends(get_conversation_service),
):
    items, total = svc.list(user.id, skip, limit)
    return ConversationList(items=items, total=total, skip=skip, limit=limit)


@router.get("/{conversation_id}", response_model=ConversationOut)
def get_conversation(
    conversation_id: int, user: User = Depends(get_current_user), svc: ConversationService = Depends(get_conversation_service)
):
    return svc.get_owned(conversation_id, user.id)


@router.put("/{conversation_id}", response_model=ConversationOut)
def rename_conversation(
    conversation_id: int,
    data: ConversationUpdate,
    user: User = Depends(get_current_user),
    svc: ConversationService = Depends(get_conversation_service),
):
    return svc.rename(conversation_id, user.id, data)


@router.delete("/{conversation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_conversation(
    conversation_id: int, user: User = Depends(get_current_user), svc: ConversationService = Depends(get_conversation_service)
) -> Response:
    svc.delete(conversation_id, user.id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
