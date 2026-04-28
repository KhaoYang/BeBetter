from pydantic import BaseModel


class CommunityCreate(BaseModel):
    name: str
    description: str
    goal_template: str | None = None


class CommunityOut(BaseModel):
    id: str
    name: str
    description: str
    goal_template: str | None = None
    member_count: int
    owner_id: str
    created_at: str


class MemberOut(BaseModel):
    user_id: str
    username: str


class GoalCreate(BaseModel):
    description: str
    target: str


class GoalOut(BaseModel):
    id: str
    user_id: str
    community_id: str
    description: str
    target: str
    week: str


class SubmissionCreate(BaseModel):
    notes: str | None = None


class SubmissionOut(BaseModel):
    id: str
    user_id: str
    community_id: str
    filename: str
    content_type: str
    file_size: int
    status: str
    approvals_count: int
    created_at: str
