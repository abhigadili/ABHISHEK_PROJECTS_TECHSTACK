from fastapi import APIRouter, Depends, Query

from app.core.dependencies import get_current_user, get_document_service
from app.models.user import User
from app.schemas.extraction import ExtractionResponse, PreviewResponse
from app.services.document_service import DocumentService

router = APIRouter(prefix="/documents", tags=["Extraction"])


@router.post("/{document_id}/extract", response_model=ExtractionResponse)
async def extract_document(document_id: int, user: User = Depends(get_current_user), svc: DocumentService = Depends(get_document_service)):
    """(Re-)run text extraction on the stored file and return the structured result including the full text."""
    return await svc.extract(document_id, user.id)


@router.get("/{document_id}/preview", response_model=PreviewResponse)
def preview_document(
    document_id: int,
    page: int = Query(1, ge=1),
    page_size: int = Query(5, ge=1, le=50, description="Sections (PDF pages / DOCX parts) per page"),
    user: User = Depends(get_current_user),
    svc: DocumentService = Depends(get_document_service),
):
    return svc.preview(document_id, user.id, page, page_size)
