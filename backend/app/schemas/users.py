from pydantic import BaseModel


class UserProfile(BaseModel):
    id: str
    username: str
    email: str
    display_name: str | None = None
    bio: str | None = None
    avatar_url: str | None = None


class UserUpdate(BaseModel):
    display_name: str | None = None
    bio: str | None = None
    avatar_url: str | None = None


class PublicProfile(BaseModel):
    id: str
    username: str
    display_name: str | None = None
    bio: str | None = None
    avatar_url: str | None = None
