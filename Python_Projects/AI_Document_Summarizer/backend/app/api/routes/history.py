from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user, get_document_service, get_document_repository, get_summary_repository
from app.models.user import User
from app.repositories.document_repository import DocumentRepository
from app.repositories.summary_repository import SummaryRepository
from app.schemas.document import DashboardOut
from app.schemas.summary import SummaryOut
from app.services.document_service import DocumentService

router = APIRouter(prefix="/history", tags=["History"])


@router.get("/dashboard", response_model=DashboardOut)
def dashboard(
    user: User = Depends(get_current_user),
    docs: DocumentRepository = Depends(get_document_repository),
    summaries: SummaryRepository = Depends(get_summary_repository),
    doc_svc: DocumentService = Depends(get_document_service),
):
    """Counters + the 5 most recent documents and summaries for the dashboard page."""
    recent_docs, _ = doc_svc.list(user.id, q=None, file_type=None, created_from=None, created_to=None, skip=0, limit=5)
    recent_summaries, _ = summaries.list_for_user(user.id, document_id=None, status=None, skip=0, limit=5)
    return DashboardOut(
        total_documents=docs.count_for_user(user.id),
        total_summaries=summaries.count_for_user(user.id),
        completed_summaries=summaries.count_for_user(user.id, "completed"),
        recent_documents=recent_docs,
        recent_summaries=[SummaryOut.from_model(s) for s in recent_summaries],
    )
