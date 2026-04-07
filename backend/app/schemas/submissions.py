from pydantic import BaseModel


class VoteCreate(BaseModel):
    vote: str
    comment: str | None = None


class VoteOut(BaseModel):
    id: str
    user_id: str
    submission_id: str
    vote: str
    comment: str | None = None
    created_at: str
