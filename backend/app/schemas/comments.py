from pydantic import BaseModel


class CommentCreate(BaseModel):
    body: str


class CommentOut(BaseModel):
    id: str
    submission_id: str
    author_id: str
    body: str
    created_at: str
