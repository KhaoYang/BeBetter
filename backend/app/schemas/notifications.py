from pydantic import BaseModel


class NotificationOut(BaseModel):
    id: str
    type: str
    message: str
    read: bool
    created_at: str
