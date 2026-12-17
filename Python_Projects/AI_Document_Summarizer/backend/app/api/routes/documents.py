from datetime import datetime
from typing import Literal

from fastapi import APIRouter, Depends, File, Query, Response, UploadFile, status

from app.core.dependencies import get_current_user, get_document_service
from app.models.user import User
from app.schemas.document import DocumentList, DocumentOut
from app.services.document_service import DocumentService

router = APIRouter(prefix="/documents", tags=["Documents"])


@router.post("/upload", response_model=DocumentOut, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(..., description="A .pdf or .docx file"),
    user: User = Depends(get_current_user),
    svc: DocumentService = Depends(get_document_service),
):
    """Validate (extension, MIME, signature, size), store safely, extract text, save metadata.
    Corrupt, password-protected, scanned (no text) or empty files are rejected with 4xx and nothing is kept."""
    doc = await svc.upload(user.id, file)
    return svc.to_out(doc, 0)


@router.get("", response_model=DocumentList)
def list_documents(
    q: str | None = Query(None, max_length=100, description="Search in the file name"),
    file_type: Literal["pdf", "docx"] | None = None,
    created_from: datetime | None = Query(None, description="Uploaded on/after (ISO 8601, UTC)"),
    created_to: datetime | None = Query(None, description="Uploaded on/before (ISO 8601, UTC)"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    user: User = Depends(get_current_user),
    svc: DocumentService = Depends(get_document_service),
):
    items, total = svc.list(user.id, q=q, file_type=file_type, created_from=created_from, created_to=created_to, skip=skip, limit=limit)
    return DocumentList(items=items, total=total, skip=skip, limit=limit)


@router.get("/{document_id}", response_model=DocumentOut)
def get_document(document_id: int, user: User = Depends(get_current_user), svc: DocumentService = Depends(get_document_service)):
    return svc.to_out(svc.get_owned(document_id, user.id))


@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_document(document_id: int, user: User = Depends(get_current_user), svc: DocumentService = Depends(get_document_service)) -> Response:
    """Deletes the record, its summaries (cascade), the uploaded file, the extracted text and cached chunk notes."""
    svc.delete(document_id, user.id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
