from fastapi import APIRouter

from app.schemas.submissions import VoteCreate, VoteOut

router = APIRouter(prefix="/api/submissions", tags=["submissions"])


@router.post("/{submission_id}/votes", response_model=VoteOut)
def create_vote(submission_id: str, body: VoteCreate):
    return VoteOut(
        id="vote-1",
        user_id="user-2",
        submission_id=submission_id,
        vote=body.vote,
        comment=body.comment,
        created_at="2025-03-20T12:00:00Z",
    )


@router.get("/{submission_id}/votes", response_model=list[VoteOut])
def list_votes(submission_id: str):
    return [
        VoteOut(
            id="vote-1",
            user_id="user-2",
            submission_id=submission_id,
            vote="approve",
            comment="Looks great!",
            created_at="2025-03-20T12:00:00Z",
        ),
    ]
