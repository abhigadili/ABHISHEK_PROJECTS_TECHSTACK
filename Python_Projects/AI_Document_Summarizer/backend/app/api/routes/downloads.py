import re
from typing import Literal
from urllib.parse import quote

from fastapi import APIRouter, Depends, Response

from app.core.dependencies import get_current_user, get_summarization_service
from app.models.user import User
from app.schemas.summary import SummaryOut
from app.services.export_service import export_service
from app.services.summarization_service import SummarizationService

router = APIRouter(prefix="/summaries", tags=["Downloads"])

MEDIA = {
    "txt": "text/plain; charset=utf-8",
    "pdf": "application/pdf",
    "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
}


def _download(summary_id: int, fmt: str, user: User, svc: SummarizationService) -> Response:
    summary = SummaryOut.from_model(svc.get_owned(summary_id, user.id))
    data = getattr(export_service, f"to_{fmt}")(summary)
    stem = re.sub(r"[^\w.-]+", "_", (summary.document_filename or "document").rsplit(".", 1)[0]).strip("._") or "document"
    name = f"{stem}_summary_{summary.id}.{fmt}"
    return Response(
        content=data,
        media_type=MEDIA[fmt],
        headers={
            "Content-Disposition": f"attachment; filename=\"{name.encode('ascii', 'ignore').decode() or 'summary.' + fmt}\"; filename*=UTF-8''{quote(name)}",
            "Access-Control-Expose-Headers": "Content-Disposition",
            "X-Content-Type-Options": "nosniff",
        },
    )


@router.get("/{summary_id}/download/{fmt}")
def download_summary(
    summary_id: int,
    fmt: Literal["txt", "pdf", "docx"],
    user: User = Depends(get_current_user),
    svc: SummarizationService = Depends(get_summarization_service),
):
    """Download a completed summary as TXT, PDF or DOCX (`/download/txt`, `/download/pdf`, `/download/docx`)."""
    return _download(summary_id, fmt, user, svc)
