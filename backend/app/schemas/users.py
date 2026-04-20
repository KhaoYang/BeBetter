from pydantic import BaseModel


class UserProfile(BaseModel):
    id: str
    username: str
    email: str


class PublicProfile(BaseModel):
    id: str
    username: str
