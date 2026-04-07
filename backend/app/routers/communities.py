from fastapi import APIRouter

from app.schemas.communities import (
    CommunityCreate,
    CommunityOut,
    GoalCreate,
    GoalOut,
    MemberOut,
    MessageOut,
    RoleUpdate,
    SubmissionCreate,
    SubmissionOut,
)

router = APIRouter(prefix="/api/communities", tags=["communities"])

STUB_COMMUNITY = CommunityOut(
    id="community-1",
    name="Morning Runners",
    description="Run every morning before 8am",
    goal_template="Run at least 3 times this week",
    member_count=42,
    created_at="2025-01-15T00:00:00Z",
)


@router.post("/", response_model=CommunityOut)
def create_community(body: CommunityCreate):
    return STUB_COMMUNITY


@router.get("/", response_model=list[CommunityOut])
def list_communities():
    return [STUB_COMMUNITY]


@router.get("/{community_id}", response_model=CommunityOut)
def get_community(community_id: str):
    return STUB_COMMUNITY


@router.post("/{community_id}/join")
def join_community(community_id: str):
    return {"message": "Joined community"}


@router.post("/{community_id}/leave")
def leave_community(community_id: str):
    return {"message": "Left community"}


@router.get("/{community_id}/members", response_model=list[MemberOut])
def list_members(community_id: str):
    return [
        MemberOut(user_id="user-1", username="johndoe", role="owner"),
        MemberOut(user_id="user-2", username="janedoe", role="member"),
    ]


@router.patch("/{community_id}/members/{user_id}/role", response_model=MemberOut)
def update_member_role(community_id: str, user_id: str, body: RoleUpdate):
    return MemberOut(user_id=user_id, username="janedoe", role=body.role)


# --- Goals ---


@router.post("/{community_id}/goals", response_model=GoalOut)
def create_goal(community_id: str, body: GoalCreate):
    return GoalOut(
        id="goal-1",
        user_id="user-1",
        community_id=community_id,
        description=body.description,
        target=body.target,
        week="2025-W12",
    )


@router.get("/{community_id}/goals", response_model=list[GoalOut])
def list_goals(community_id: str):
    return [
        GoalOut(
            id="goal-1",
            user_id="user-1",
            community_id=community_id,
            description="Run 5K three times",
            target="3 runs",
            week="2025-W12",
        ),
    ]


# --- Submissions ---


@router.post("/{community_id}/submissions", response_model=SubmissionOut)
def create_submission(community_id: str, body: SubmissionCreate):
    return SubmissionOut(
        id="submission-1",
        user_id="user-1",
        community_id=community_id,
        goal_id=body.goal_id,
        proof_url="https://s3.example.com/proof/submission-1.jpg",
        status="pending",
        created_at="2025-03-20T10:00:00Z",
    )


@router.get("/{community_id}/submissions", response_model=list[SubmissionOut])
def list_submissions(community_id: str):
    return [
        SubmissionOut(
            id="submission-1",
            user_id="user-1",
            community_id=community_id,
            goal_id="goal-1",
            proof_url="https://s3.example.com/proof/submission-1.jpg",
            status="pending",
            created_at="2025-03-20T10:00:00Z",
        ),
    ]


# /pending must be defined BEFORE /{submission_id} to avoid path collision
@router.get("/{community_id}/submissions/pending", response_model=list[SubmissionOut])
def list_pending_submissions(community_id: str):
    return [
        SubmissionOut(
            id="submission-1",
            user_id="user-1",
            community_id=community_id,
            goal_id="goal-1",
            proof_url="https://s3.example.com/proof/submission-1.jpg",
            status="pending",
            created_at="2025-03-20T10:00:00Z",
        ),
    ]


@router.get(
    "/{community_id}/submissions/{submission_id}", response_model=SubmissionOut
)
def get_submission(community_id: str, submission_id: str):
    return SubmissionOut(
        id=submission_id,
        user_id="user-1",
        community_id=community_id,
        goal_id="goal-1",
        proof_url="https://s3.example.com/proof/submission-1.jpg",
        status="pending",
        created_at="2025-03-20T10:00:00Z",
    )


# --- Messages ---


@router.get("/{community_id}/messages", response_model=list[MessageOut])
def list_messages(community_id: str, before: str | None = None, limit: int = 50):
    return [
        MessageOut(
            id="msg-1",
            user_id="user-1",
            content="Great run today!",
            created_at="2025-03-20T09:00:00Z",
        ),
    ]
