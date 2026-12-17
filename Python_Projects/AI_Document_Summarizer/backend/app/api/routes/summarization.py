from typing import Literal

from fastapi import APIRouter, Depends, Query, Response, status

from app.core.config import settings
from app.core.dependencies import get_current_user, get_summarization_service
from app.models.user import User
from app.schemas.summarization import (
    GenerateSummaryRequest,
    IncludeOption,
    OptionCatalog,
    RegenerateSummaryRequest,
    SummaryLength,
    SummaryStyle,
    SummaryType,
)
from app.schemas.summary import SummaryList, SummaryOut
from app.services import prompts
from app.services.export_service import label
from app.services.summarization_service import SummarizationService

router = APIRouter(prefix="/summaries", tags=["Summaries"])


@router.get("/options", response_model=OptionCatalog)
def get_options(_: User = Depends(get_current_user)):
    """Everything the UI needs to build the configuration form (single source of truth = the backend enums)."""
    describe = lambda enum: [{"value": e.value, "label": label(e.value)} for e in enum]  # noqa: E731
    return OptionCatalog(
        summary_types=describe(SummaryType),
        summary_lengths=[{"value": e.value, "label": label(e.value), "words": prompts.LENGTH_WORDS.get(e)} for e in SummaryLength],
        styles=describe(SummaryStyle),
        include_options=[
            {"value": IncludeOption.keywords.value, "label": "Important keywords"},
            {"value": IncludeOption.main_topics.value, "label": "Main topics"},
            {"value": IncludeOption.action_items.value, "label": "Action items"},
            {"value": IncludeOption.dates_figures.value, "label": "Important dates and figures"},
        ],
        models=settings.model_list,
        default_model=settings.openai_model,
        max_custom_summary_words=settings.max_custom_summary_words,
        max_upload_size_mb=settings.max_upload_size_mb,
        allowed_extensions=[".pdf", ".docx"],
        openai_configured=settings.openai_configured,
    )


@router.post("/generate", response_model=SummaryOut, status_code=status.HTTP_202_ACCEPTED)
async def generate_summary(
    request: GenerateSummaryRequest, user: User = Depends(get_current_user), svc: SummarizationService = Depends(get_summarization_service)
):
    """(async so that the background task is attached to the running event loop)
    Starts summarisation in the background and returns immediately (202) with status 'pending'.
    Poll GET /summaries/{id} until processing_status is 'completed' or 'failed'."""
    return SummaryOut.from_model(svc.create(user.id, request))


@router.get("", response_model=SummaryList)
def list_summaries(
    document_id: int | None = Query(None, gt=0),
    status_filter: Literal["pending", "processing", "completed", "failed"] | None = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    user: User = Depends(get_current_user),
    svc: SummarizationService = Depends(get_summarization_service),
):
    items, total = svc.list(user.id, document_id=document_id, status=status_filter, skip=skip, limit=limit)
    return SummaryList(items=[SummaryOut.from_model(s) for s in items], total=total, skip=skip, limit=limit)


@router.get("/{summary_id}", response_model=SummaryOut)
def get_summary(summary_id: int, user: User = Depends(get_current_user), svc: SummarizationService = Depends(get_summarization_service)):
    return SummaryOut.from_model(svc.get_owned(summary_id, user.id))


@router.post("/{summary_id}/regenerate", response_model=SummaryOut, status_code=status.HTTP_202_ACCEPTED)
async def regenerate_summary(
    summary_id: int,
    overrides: RegenerateSummaryRequest | None = None,
    user: User = Depends(get_current_user),
    svc: SummarizationService = Depends(get_summarization_service),
):
    """Creates a NEW summary (the old one stays in history) with the same options, optionally overridden."""
    return SummaryOut.from_model(svc.regenerate(summary_id, user.id, overrides or RegenerateSummaryRequest()))


@router.delete("/{summary_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_summary(summary_id: int, user: User = Depends(get_current_user), svc: SummarizationService = Depends(get_summarization_service)) -> Response:
    svc.delete(summary_id, user.id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
