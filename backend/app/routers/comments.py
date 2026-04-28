from datetime import datetime

from fastapi import APIRouter, Depends

from app.dependencies import get_current_user
from app.models import User
from app.schemas.comments import CommentCreate, CommentOut

router = APIRouter(prefix="/api/comments", tags=["comments"])


@router.post("/{submission_id}", response_model=CommentOut)
def create_comment(
    submission_id: str,
    body: CommentCreate,
    current_user: User = Depends(get_current_user),
):
    return CommentOut(
        id="comment-1",
        submission_id=submission_id,
        author_id=current_user.id,
        body=body.body,
        created_at=datetime.utcnow().isoformat() + "Z",
    )


@router.get("/{submission_id}", response_model=list[CommentOut])
def list_comments(submission_id: str):
    return []
