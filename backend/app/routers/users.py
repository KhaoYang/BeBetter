from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.db import get_session
from app.dependencies import get_current_user
from app.models import User
from app.schemas.streaks import StreakOut
from app.schemas.users import PublicProfile, UserProfile

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("/me", response_model=UserProfile)
def get_me(current_user: User = Depends(get_current_user)):
    return UserProfile(
        id=current_user.id,
        username=current_user.username,
        email=current_user.email,
    )


@router.get("/{user_id}", response_model=PublicProfile)
def get_user(user_id: str, session: Session = Depends(get_session)):
    user = session.exec(select(User).where(User.id == user_id)).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return PublicProfile(
        id=user.id,
        username=user.username,
    )


@router.get("/{user_id}/streaks", response_model=list[StreakOut])
def get_user_streaks(user_id: str):
    return []
