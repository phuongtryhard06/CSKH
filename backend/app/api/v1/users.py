from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from app.api.deps import get_db, get_current_user, RoleChecker
from app.models.user import User
from pydantic import BaseModel, ConfigDict

router = APIRouter()

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str | None = None
    is_active: bool
    role_name: str | None = None

    model_config = ConfigDict(from_attributes=True)

@router.get("/me", response_model=UserResponse)
async def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    """Get current logged in user profile"""
    return {
        "id": current_user.id,
        "email": current_user.email,
        "full_name": current_user.full_name,
        "is_active": current_user.is_active,
        "role_name": current_user.role.role_name if current_user.role else None
    }

@router.get("/", response_model=List[UserResponse])
async def list_users(
    skip: int = 0,
    limit: int = 100,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(RoleChecker(["ADMIN", "TEAM_LEAD"]))
):
    """List all users (Admin/Team Lead only)"""
    from sqlalchemy.orm import selectinload
    result = await db.execute(
        select(User).options(selectinload(User.role)).offset(skip).limit(limit)
    )
    users = result.scalars().all()
    
    return [
        {
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "is_active": u.is_active,
            "role_name": u.role.role_name if u.role else None
        } for u in users
    ]
