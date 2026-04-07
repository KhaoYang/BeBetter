from fastapi import APIRouter

from app.schemas.notifications import NotificationOut

router = APIRouter(prefix="/api/notifications", tags=["notifications"])


@router.get("/", response_model=list[NotificationOut])
def list_notifications():
    return [
        NotificationOut(
            id="notif-1",
            type="reminder",
            message="You haven't submitted proof this week!",
            read=False,
            created_at="2025-03-20T08:00:00Z",
        ),
    ]


@router.patch("/{notification_id}/read", response_model=NotificationOut)
def mark_notification_read(notification_id: str):
    return NotificationOut(
        id=notification_id,
        type="reminder",
        message="You haven't submitted proof this week!",
        read=True,
        created_at="2025-03-20T08:00:00Z",
    )
