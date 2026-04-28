from fastapi import APIRouter, Depends, HTTPException, UploadFile, status
from sqlmodel import Session, select

from app.db import get_session
from app.dependencies import get_current_user
from app.models import Community, Membership, Submission, User, Vote
from app.schemas.communities import SubmissionOut
from app.schemas.submissions import VoteCreate, VoteOut
from app.storage import save_upload

router = APIRouter(prefix="/api/submissions", tags=["submissions"])


def _get_submission(session: Session, submission_id: str) -> Submission:
    submission = session.exec(
        select(Submission).where(Submission.id == submission_id)
    ).first()
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
    return submission


def _ensure_member(session: Session, community_id: str, user_id: str) -> None:
    membership = session.exec(
        select(Membership).where(
            (Membership.community_id == community_id) & (Membership.user_id == user_id)
        )
    ).first()
    if not membership:
        raise HTTPException(status_code=403, detail="Not a community member")


@router.post("/", response_model=SubmissionOut)
def create_submission(
    community_id: str,
    file: UploadFile,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    community = session.exec(
        select(Community).where(Community.id == community_id)
    ).first()
    if not community:
        raise HTTPException(status_code=404, detail="Community not found")

    _ensure_member(session, community_id, current_user.id)
    try:
        stored_name, file_size = save_upload(file)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    submission = Submission(
        user_id=current_user.id,
        community_id=community_id,
        filename=stored_name,
        content_type=file.content_type or "application/octet-stream",
        file_size=file_size,
    )
    session.add(submission)
    session.commit()
    session.refresh(submission)

    return SubmissionOut(
        id=submission.id,
        user_id=submission.user_id,
        community_id=submission.community_id,
        filename=submission.filename,
        content_type=submission.content_type,
        file_size=submission.file_size,
        status=submission.status,
        approvals_count=submission.approvals_count,
        created_at=submission.created_at.isoformat() + "Z",
    )


@router.post("/{submission_id}/votes", response_model=VoteOut)
def create_vote(
    submission_id: str,
    body: VoteCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    if body.vote not in {"approve", "reject"}:
        raise HTTPException(status_code=400, detail="Invalid vote")

    submission = _get_submission(session, submission_id)
    _ensure_member(session, submission.community_id, current_user.id)

    if submission.user_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot vote on own submission")

    existing = session.exec(
        select(Vote).where(
            (Vote.submission_id == submission_id) & (Vote.user_id == current_user.id)
        )
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Already voted",
        )

    vote = Vote(
        submission_id=submission_id,
        user_id=current_user.id,
        vote=body.vote,
    )
    session.add(vote)

    if body.vote == "approve":
        submission.approvals_count += 1
        if submission.approvals_count >= 2:
            submission.status = "validated"

    session.add(submission)
    session.commit()
    session.refresh(vote)

    return VoteOut(
        id=vote.id,
        user_id=vote.user_id,
        submission_id=vote.submission_id,
        vote=vote.vote,
        created_at=vote.created_at.isoformat() + "Z",
    )


@router.get("/{submission_id}", response_model=SubmissionOut)
def get_submission(submission_id: str, session: Session = Depends(get_session)):
    submission = _get_submission(session, submission_id)
    return SubmissionOut(
        id=submission.id,
        user_id=submission.user_id,
        community_id=submission.community_id,
        filename=submission.filename,
        content_type=submission.content_type,
        file_size=submission.file_size,
        status=submission.status,
        approvals_count=submission.approvals_count,
        created_at=submission.created_at.isoformat() + "Z",
    )


@router.get("/{submission_id}/votes", response_model=list[VoteOut])
def list_votes(submission_id: str, session: Session = Depends(get_session)):
    votes = session.exec(select(Vote).where(Vote.submission_id == submission_id)).all()
    return [
        VoteOut(
            id=vote.id,
            user_id=vote.user_id,
            submission_id=vote.submission_id,
            vote=vote.vote,
            created_at=vote.created_at.isoformat() + "Z",
        )
        for vote in votes
    ]
