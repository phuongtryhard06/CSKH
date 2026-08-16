from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from redis.asyncio import Redis

from app.api.deps import get_db, oauth2_scheme, get_current_user_payload
from app.core.redis import get_redis_client
from app.core.security import verify_password, create_access_token
from app.models.user import User
from app.schemas.auth import Token, LoginRequest
from app.config import settings

router = APIRouter()

@router.post("/login", response_model=Token)
async def login(
    login_data: LoginRequest,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(User).where(User.email == login_data.email))
    user = result.scalars().first()
    
    if not user or not verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Tài khoản hoặc mật khẩu không chính xác",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Tài khoản đã bị tạm khóa")

    access_token = create_access_token(subject=user.id)
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/logout")
async def logout(
    token: str = Depends(oauth2_scheme),
    payload: dict = Depends(get_current_user_payload),
    redis: Redis = Depends(get_redis_client)
):
    # Get token expiration to set TTL in Redis
    exp = payload.get("exp")
    if exp:
        import time
        ttl = max(0, int(exp - time.time()))
        if ttl > 0:
            await redis.setex(f"blacklist:{token}", ttl, "true")
    
    return {"message": "Logged out successfully"}
