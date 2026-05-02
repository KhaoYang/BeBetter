from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select

from app.db import get_session
from app.dependencies import get_current_user
from app.models import Community, Membership, Submission, User
from app.schemas.communities import (
    CommunityCreate,
    CommunityOut,
    GoalCreate,
    GoalOut,
    MemberOut,
    SubmissionCreate,
    SubmissionOut,
)

router = APIRouter(prefix="/api/communities", tags=["communities"])


def _count_members(session: Session, community_id: str) -> int:
    return len(
        session.exec(select(Membership).where(Membership.community_id == community_id)).all()
    )


@router.post("/", response_model=CommunityOut)
def create_community(
    body: CommunityCreate,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    community = Community(
        name=body.name.strip(),
        description=body.description.strip(),
        goal_template=body.goal_template.strip() if body.goal_template else None,
        owner_id=current_user.id,
    )
    session.add(community)
    session.commit()
    session.refresh(community)

    membership = Membership(user_id=current_user.id, community_id=community.id)
    session.add(membership)
    session.commit()

    return CommunityOut(
        id=community.id,
        name=community.name,
        description=community.description,
        goal_template=community.goal_template,
        member_count=1,
        owner_id=community.owner_id,
        created_at=community.created_at.isoformat() + "Z",
    )


@router.get("/", response_model=list[CommunityOut])
def list_communities(session: Session = Depends(get_session)):
    communities = session.exec(select(Community)).all()
    return [
        CommunityOut(
            id=community.id,
            name=community.name,
            description=community.description,
            goal_template=community.goal_template,
            member_count=_count_members(session, community.id),
            owner_id=community.owner_id,
            created_at=community.created_at.isoformat() + "Z",
        )
        for community in communities
    ]


@router.get("/{community_id}", response_model=CommunityOut)
def get_community(community_id: str, session: Session = Depends(get_session)):
    community = session.exec(
        select(Community).where(Community.id == community_id)
    ).first()
    if not community:
        raise HTTPException(status_code=404, detail="Community not found")
    return CommunityOut(
        id=community.id,
        name=community.name,
        description=community.description,
        goal_template=community.goal_template,
        member_count=_count_members(session, community.id),
        owner_id=community.owner_id,
        created_at=community.created_at.isoformat() + "Z",
    )


@router.post("/{community_id}/join")
def join_community(
    community_id: str,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    community = session.exec(
        select(Community).where(Community.id == community_id)
    ).first()
    if not community:
        raise HTTPException(status_code=404, detail="Community not found")

    existing = session.exec(
        select(Membership).where(
            (Membership.community_id == community_id)
            & (Membership.user_id == current_user.id)
        )
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Already a member",
        )

    membership = Membership(user_id=current_user.id, community_id=community_id)
    session.add(membership)
    session.commit()
    return {"message": "Joined community"}


@router.post("/{community_id}/leave")
def leave_community(
    community_id: str,
    session: Session = Depends(get_session),
    current_user: User = Depends(get_current_user),
):
    membership = session.exec(
        select(Membership).where(
            (Membership.community_id == community_id)
            & (Membership.user_id == current_user.id)
        )
    ).first()
    if not membership:
        raise HTTPException(status_code=404, detail="Membership not found")

    session.delete(membership)
    session.commit()
    return {"message": "Left community"}


@router.get("/{community_id}/members", response_model=list[MemberOut])
def list_members(community_id: str, session: Session = Depends(get_session)):
    memberships = session.exec(
        select(Membership).where(Membership.community_id == community_id)
    ).all()
    user_ids = [membership.user_id for membership in memberships]
    if not user_ids:
        return []

    users = session.exec(select(User).where(User.id.in_(user_ids))).all()
    users_by_id = {user.id: user for user in users}
    return [
        MemberOut(user_id=user_id, username=users_by_id[user_id].username)
        for user_id in user_ids
        if user_id in users_by_id
    ]


# --- Goals ---


@router.post("/{community_id}/goals", response_model=GoalOut)
def create_goal(community_id: str, body: GoalCreate):
    raise HTTPException(status_code=501, detail="Goals not implemented")


@router.get("/{community_id}/goals", response_model=list[GoalOut])
def list_goals(community_id: str):
    raise HTTPException(status_code=501, detail="Goals not implemented")


# --- Submissions ---


@router.post("/{community_id}/submissions", response_model=SubmissionOut)
def create_submission(community_id: str, body: SubmissionCreate):
    raise HTTPException(status_code=501, detail="Use /api/submissions endpoint")


@router.get("/{community_id}/submissions", response_model=list[SubmissionOut])
def list_submissions(community_id: str, session: Session = Depends(get_session)):
    submissions = session.exec(
        select(Submission).where(Submission.community_id == community_id)
    ).all()
    return [
        SubmissionOut(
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
        for submission in submissions
    ]


# /pending must be defined BEFORE /{submission_id} to avoid path collision
@router.get("/{community_id}/submissions/pending", response_model=list[SubmissionOut])
def list_pending_submissions(community_id: str, session: Session = Depends(get_session)):
    submissions = session.exec(
        select(Submission).where(
            (Submission.community_id == community_id)
            & (Submission.status == "pending")
        )
    ).all()
    return [
        SubmissionOut(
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
        for submission in submissions
    ]


@router.get(
    "/{community_id}/submissions/{submission_id}", response_model=SubmissionOut
)
def get_community_submission(
    community_id: str,
    submission_id: str,
    session: Session = Depends(get_session),
):
    submission = session.exec(
        select(Submission).where(
            (Submission.id == submission_id) & (Submission.community_id == community_id)
        )
    ).first()
    if not submission:
        raise HTTPException(status_code=404, detail="Submission not found")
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
