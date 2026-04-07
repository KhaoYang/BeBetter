from pydantic import BaseModel


class StreakOut(BaseModel):
    community_id: str
    community_name: str
    current_streak: int
    longest_streak: int


class RewardOut(BaseModel):
    id: str
    name: str
    description: str
    icon_url: str
    unlocked_at: str | None = None
