from pydantic import BaseModel


class CommunityCreate(BaseModel):
    name: str
    description: str
    goal_template: str


class CommunityOut(BaseModel):
    id: str
    name: str
    description: str
    goal_template: str
    member_count: int
    created_at: str


class MemberOut(BaseModel):
    user_id: str
    username: str
    role: str


class RoleUpdate(BaseModel):
    role: str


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
    goal_id: str
    notes: str | None = None


class SubmissionOut(BaseModel):
    id: str
    user_id: str
    community_id: str
    goal_id: str
    proof_url: str
    status: str
    created_at: str


class MessageOut(BaseModel):
    id: str
    user_id: str
    content: str
    created_at: str
