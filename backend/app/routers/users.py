from fastapi import APIRouter

from app.schemas.rewards import RewardOut, StreakOut
from app.schemas.users import PublicProfile, UserProfile, UserUpdate

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("/me", response_model=UserProfile)
def get_me():
    return UserProfile(
        id="user-1",
        username="johndoe",
        email="john@example.com",
        display_name="John Doe",
        bio="Hello world",
        avatar_url=None,
    )


@router.patch("/me", response_model=UserProfile)
def update_me(body: UserUpdate):
    return UserProfile(
        id="user-1",
        username="johndoe",
        email="john@example.com",
        display_name=body.display_name or "John Doe",
        bio=body.bio or "Hello world",
        avatar_url=body.avatar_url,
    )


@router.get("/{user_id}", response_model=PublicProfile)
def get_user(user_id: str):
    return PublicProfile(
        id=user_id,
        username="johndoe",
        display_name="John Doe",
        bio="Hello world",
        avatar_url=None,
    )


@router.get("/{user_id}/streaks", response_model=list[StreakOut])
def get_user_streaks(user_id: str):
    return [
        StreakOut(
            community_id="community-1",
            community_name="Morning Runners",
            current_streak=5,
            longest_streak=12,
        ),
    ]


@router.get("/{user_id}/rewards", response_model=list[RewardOut])
def get_user_rewards(user_id: str):
    return [
        RewardOut(
            id="reward-1",
            name="4-Week Streak",
            description="Completed 4 consecutive weeks",
            icon_url="/badges/4-week.png",
            unlocked_at="2025-03-01T00:00:00Z",
        ),
    ]
