from fastapi import APIRouter

from app.schemas.auth import LoginRequest, RefreshRequest, RegisterRequest, TokenResponse

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse)
def register(body: RegisterRequest):
    return TokenResponse(
        access_token="stub-access-token",
        refresh_token="stub-refresh-token",
    )


@router.post("/login", response_model=TokenResponse)
def login(body: LoginRequest):
    return TokenResponse(
        access_token="stub-access-token",
        refresh_token="stub-refresh-token",
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh(body: RefreshRequest):
    return TokenResponse(
        access_token="stub-access-token",
        refresh_token="stub-refresh-token",
    )
