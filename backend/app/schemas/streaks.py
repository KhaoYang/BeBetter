from pydantic import BaseModel


class StreakOut(BaseModel):
    community_id: str
    community_name: str
    current_streak: int
