from fastapi import APIRouter, Depends, Query, Response, status
from fastapi.responses import StreamingResponse

from app.core.dependencies import get_chat_service, get_current_user
from app.models.user import User
from app.schemas.chat import (
    ModelCatalog,
    MessageList,
    RegenerateRequest,
    SendMessageRequest,
    SendMessageResponse,
)
from app.services.chat_service import ChatService
from app.services.openai_service import openai_service

router = APIRouter(prefix="/chat", tags=["Chat"])

SSE_HEADERS = {"Cache-Control": "no-cache, no-transform", "Connection": "keep-alive", "X-Accel-Buffering": "no"}


@router.get("/models", response_model=ModelCatalog)
def list_models(_: User = Depends(get_current_user)):
    """Models the UI may offer, and which parameters each supports."""
    return openai_service.catalog()


@router.post("/{conversation_id}/messages", response_model=SendMessageResponse, status_code=status.HTTP_201_CREATED)
async def send_message(
    conversation_id: int,
    data: SendMessageRequest,
    user: User = Depends(get_current_user),
    svc: ChatService = Depends(get_chat_service),
):
    """Non-streaming: stores the user message, waits for the full answer, returns both."""
    turn = svc.start_turn(conversation_id, user.id, data.content, data.settings)
    assistant, conv = await svc.reply(turn, user.id)
    return SendMessageResponse(user_message=turn.user_message, assistant_message=assistant, conversation=conv)


@router.get("/{conversation_id}/messages", response_model=MessageList)
def get_messages(
    conversation_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(500, ge=1, le=1000),
    user: User = Depends(get_current_user),
    svc: ChatService = Depends(get_chat_service),
):
    items, total = svc.list_messages(conversation_id, user.id, skip, limit)
    return MessageList(items=items, total=total, skip=skip, limit=limit)


@router.delete("/{conversation_id}/messages", status_code=status.HTTP_204_NO_CONTENT)
def clear_messages(conversation_id: int, user: User = Depends(get_current_user), svc: ChatService = Depends(get_chat_service)) -> Response:
    """Clear conversation: delete all messages but keep the conversation."""
    svc.clear(conversation_id, user.id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{conversation_id}/stream")
async def stream_message(
    conversation_id: int,
    data: SendMessageRequest,
    user: User = Depends(get_current_user),
    svc: ChatService = Depends(get_chat_service),
):
    """Streaming: Server-Sent Events (`start`, `delta`*, `done` | `error`)."""
    turn = svc.start_turn(conversation_id, user.id, data.content, data.settings)
    return StreamingResponse(svc.stream_events(turn, user.id), media_type="text/event-stream", headers=SSE_HEADERS)


@router.post("/{conversation_id}/regenerate")
async def regenerate(
    conversation_id: int,
    data: RegenerateRequest,
    user: User = Depends(get_current_user),
    svc: ChatService = Depends(get_chat_service),
):
    """Drop the last assistant answer and stream a new one (same SSE protocol as /stream)."""
    turn = svc.start_regeneration(conversation_id, user.id, data.settings)
    return StreamingResponse(svc.stream_events(turn, user.id), media_type="text/event-stream", headers=SSE_HEADERS)
