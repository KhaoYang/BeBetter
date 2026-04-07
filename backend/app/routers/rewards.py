from fastapi import APIRouter

from app.schemas.rewards import RewardOut

router = APIRouter(prefix="/api/rewards", tags=["rewards"])


@router.get("/", response_model=list[RewardOut])
def list_rewards():
    return [
        RewardOut(
            id="reward-1",
            name="4-Week Streak",
            description="Completed 4 consecutive weeks",
            icon_url="/badges/4-week.png",
        ),
        RewardOut(
            id="reward-2",
            name="8-Week Streak",
            description="Completed 8 consecutive weeks",
            icon_url="/badges/8-week.png",
        ),
        RewardOut(
            id="reward-3",
            name="12-Week Streak",
            description="Completed 12 consecutive weeks",
            icon_url="/badges/12-week.png",
        ),
    ]
