from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth import create_access_token, get_current_user, hash_password, verify_password
from database import get_db
from models import User
from schemas import DemoSwitchRequest, TokenResponse, UserLogin, UserOut, UserRegister

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def _build_token_response(user: User) -> TokenResponse:
    token = create_access_token(user_id=user.id, email=user.email, role=user.role)
    return TokenResponse(
        access_token=token,
        user=UserOut.model_validate(user),
    )


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegister, db: Session = Depends(get_db)):
    existing = db.scalar(select(User).where(User.email == payload.email.lower()))
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        name=payload.name.strip(),
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
        role=payload.role,
        bio=payload.bio.strip() if payload.bio else None,
        avatar_url=(
            "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80"
        ),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return _build_token_response(user)


@router.post("/login", response_model=TokenResponse)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == payload.email.lower()))
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    return _build_token_response(user)


@router.post("/demo-switch", response_model=TokenResponse)
def demo_switch(payload: DemoSwitchRequest, db: Session = Depends(get_db)):
    user: User | None = None
    if payload.user_id is not None:
        user = db.get(User, payload.user_id)
    if user is None:
        default_email = "host@airbnb.co.in" if payload.role == "host" else "guest@airbnb.co.in"
        user = db.scalar(select(User).where(User.email == default_email))
    if user is None:
        user = db.scalar(select(User).where(User.role == payload.role).order_by(User.id))
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No demo {payload.role} user available.",
        )
    return _build_token_response(user)


@router.post("/become-host", response_model=TokenResponse)
def become_host(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "host":
        current_user.role = "host"
        db.commit()
        db.refresh(current_user)
    return _build_token_response(current_user)


@router.post("/become-guest", response_model=TokenResponse)
def become_guest(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role != "guest":
        current_user.role = "guest"
        db.commit()
        db.refresh(current_user)
    return _build_token_response(current_user)


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return UserOut.model_validate(current_user)


@router.get("/demo-users", response_model=list[UserOut])
def list_demo_users(db: Session = Depends(get_db)):
    demo_emails = [
        "guest@airbnb.co.in",
        "priya.guest@airbnb.co.in",
        "host@airbnb.co.in",
        "vikram.host@airbnb.co.in",
    ]
    users = db.scalars(
        select(User).where(User.email.in_(demo_emails)).order_by(User.id)
    ).all()
    return [UserOut.model_validate(u) for u in users]
