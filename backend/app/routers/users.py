from fastapi import APIRouter

from app.schemas.streaks import StreakOut
from app.schemas.users import PublicProfile, UserProfile

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("/me", response_model=UserProfile)
def get_me():
    return UserProfile(
        id="user-1",
        username="johndoe",
        email="john@example.com",
    )


@router.get("/{user_id}", response_model=PublicProfile)
def get_user(user_id: str):
    return PublicProfile(
        id=user_id,
        username="johndoe",
    )


@router.get("/{user_id}/streaks", response_model=list[StreakOut])
def get_user_streaks(user_id: str):
    return [
        StreakOut(
            community_id="community-1",
            community_name="Morning Runners",
            current_streak=5,
        ),
    ]
