import uuid
from datetime import datetime

from sqlalchemy import UniqueConstraint
from sqlmodel import Field, SQLModel


def _new_id() -> str:
    return str(uuid.uuid4())


def _utcnow() -> datetime:
    return datetime.utcnow()


class User(SQLModel, table=True):
    id: str = Field(default_factory=_new_id, primary_key=True)
    username: str = Field(index=True, unique=True)
    email: str = Field(index=True, unique=True)
    password_hash: str
    created_at: datetime = Field(default_factory=_utcnow)
    last_login_at: datetime | None = Field(default=None)


class Community(SQLModel, table=True):
    id: str = Field(default_factory=_new_id, primary_key=True)
    name: str = Field(index=True, unique=True)
    description: str
    goal_template: str | None = Field(default=None)
    owner_id: str = Field(index=True)
    created_at: datetime = Field(default_factory=_utcnow)


class Membership(SQLModel, table=True):
    __table_args__ = (UniqueConstraint("user_id", "community_id"),)

    id: str = Field(default_factory=_new_id, primary_key=True)
    user_id: str = Field(index=True)
    community_id: str = Field(index=True)
    joined_at: datetime = Field(default_factory=_utcnow)


class Submission(SQLModel, table=True):
    id: str = Field(default_factory=_new_id, primary_key=True)
    user_id: str = Field(index=True)
    community_id: str = Field(index=True)
    filename: str
    content_type: str
    file_size: int
    status: str = Field(default="pending")
    approvals_count: int = Field(default=0)
    created_at: datetime = Field(default_factory=_utcnow)


class Vote(SQLModel, table=True):
    __table_args__ = (UniqueConstraint("submission_id", "user_id"),)

    id: str = Field(default_factory=_new_id, primary_key=True)
    submission_id: str = Field(index=True)
    user_id: str = Field(index=True)
    vote: str
    created_at: datetime = Field(default_factory=_utcnow)


class Comment(SQLModel, table=True):
    id: str = Field(default_factory=_new_id, primary_key=True)
    submission_id: str = Field(index=True)
    author_id: str = Field(index=True)
    body: str
    created_at: datetime = Field(default_factory=_utcnow)
