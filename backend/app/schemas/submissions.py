from pydantic import BaseModel


class VoteCreate(BaseModel):
    vote: str


class VoteOut(BaseModel):
    id: str
    user_id: str
    submission_id: str
    vote: str
    created_at: str
