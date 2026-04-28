from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.db import get_session
from app.dependencies import get_current_user
from app.models import Comment, Submission, User
from app.schemas.comments import CommentCreate, CommentOut

router = APIRouter(prefix="/api/comments", tags=["comments"])


@router.post("/{submission_id}", response_model=CommentOut)
def create_comment(
    submission_id: str,
    body: CommentCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    submission = session.exec(
        select(Submission).where(Submission.id == submission_id)
    ).first()
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")

    comment = Comment(
        submission_id=submission_id,
        author_id=current_user.id,
        body=body.body.strip(),
    )
    session.add(comment)
    session.commit()
    session.refresh(comment)

    return CommentOut(
        id=comment.id,
        submission_id=comment.submission_id,
        author_id=comment.author_id,
        body=comment.body,
        created_at=comment.created_at.isoformat() + "Z",
    )


@router.get("/{submission_id}", response_model=list[CommentOut])
def list_comments(submission_id: str, session: Session = Depends(get_session)):
    comments = session.exec(
        select(Comment).where(Comment.submission_id == submission_id)
    ).all()
    return [
        CommentOut(
            id=comment.id,
            submission_id=comment.submission_id,
            author_id=comment.author_id,
            body=comment.body,
            created_at=comment.created_at.isoformat() + "Z",
        )
        for comment in comments
    ]
