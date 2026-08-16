import asyncio
import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import AsyncSessionLocal
from app.models.role import Role
from app.models.category import Category
from app.models.sla_policy import SLAPolicy
from app.models.user import User
from app.core.security import get_password_hash
from app.config import settings
from sqlalchemy.future import select

async def seed_roles(session: AsyncSession):
    roles = [
        {"role_name": "ADMIN", "description": "System Administrator"},
        {"role_name": "TEAM_LEAD", "description": "Support Team Lead"},
        {"role_name": "SUPPORT_AGENT", "description": "Support Agent"},
        {"role_name": "REQUESTER", "description": "End User / Requester"},
    ]
    
    for r in roles:
        result = await session.execute(select(Role).filter_by(role_name=r["role_name"]))
        if not result.scalars().first():
            role = Role(**r)
            session.add(role)
    await session.commit()
    print("Roles seeded.")

async def seed_categories(session: AsyncSession):
    categories = [
        {"name": "Tài khoản & Xác thực", "code": "ACCOUNT_AUTH", "description": "Lỗi đăng nhập, mất mật khẩu, 2FA"},
        {"name": "Bug Phần mềm", "code": "SOFTWARE_BUG", "description": "Lỗi phần mềm nội bộ"},
        {"name": "Hạ tầng Mạng", "code": "NETWORK_INFRA", "description": "Mất kết nối mạng, VPN"},
        {"name": "Cấp quyền & Tài nguyên", "code": "ACCESS_RESOURCE", "description": "Xin cấp quyền truy cập hệ thống"},
        {"name": "Hướng dẫn Kỹ thuật", "code": "TECH_GUIDE", "description": "Hỏi đáp, hướng dẫn sử dụng"},
        {"name": "Chưa phân loại", "code": "UNCATEGORIZED", "description": "Fallback cho AI Triage"},
    ]
    
    for c in categories:
        result = await session.execute(select(Category).filter_by(code=c["code"]))
        if not result.scalars().first():
            cat = Category(**c)
            session.add(cat)
    await session.commit()
    print("Categories seeded.")

async def seed_sla_policies(session: AsyncSession):
    policies = [
        {"priority_level": "CRITICAL_P1", "response_time_minutes": settings.SLA_P1_RESPONSE, "resolve_time_minutes": settings.SLA_P1_RESOLVE, "description": "Tác động nghiêm trọng, toàn hệ thống"},
        {"priority_level": "HIGH_P2", "response_time_minutes": settings.SLA_P2_RESPONSE, "resolve_time_minutes": settings.SLA_P2_RESOLVE, "description": "Tác động lớn, nhiều người bị ảnh hưởng"},
        {"priority_level": "MEDIUM_P3", "response_time_minutes": settings.SLA_P3_RESPONSE, "resolve_time_minutes": settings.SLA_P3_RESOLVE, "description": "Tác động vừa, 1 cá nhân hoặc nhóm nhỏ"},
        {"priority_level": "LOW_P4", "response_time_minutes": settings.SLA_P4_RESPONSE, "resolve_time_minutes": settings.SLA_P4_RESOLVE, "description": "Yêu cầu dịch vụ thông thường, không gấp"},
    ]
    
    for p in policies:
        result = await session.execute(select(SLAPolicy).filter_by(priority_level=p["priority_level"]))
        if not result.scalars().first():
            pol = SLAPolicy(**p)
            session.add(pol)
    await session.commit()
    print("SLA Policies seeded.")

async def seed_admin(session: AsyncSession):
    admin_email = os.getenv("ADMIN_EMAIL", "admin@cskh.vn")
    admin_password = os.getenv("ADMIN_PASSWORD", "Admin@123")
    
    result = await session.execute(select(User).filter_by(email=admin_email))
    if not result.scalars().first():
        # Get ADMIN role id
        role_res = await session.execute(select(Role).filter_by(role_name="ADMIN"))
        admin_role = role_res.scalars().first()
        
        if admin_role:
            user = User(
                email=admin_email,
                hashed_password=get_password_hash(admin_password),
                full_name=os.getenv("ADMIN_FULL_NAME", "System Administrator"),
                role_id=admin_role.id,
                is_active=True
            )
            session.add(user)
            await session.commit()
            print(f"Admin user seeded: {admin_email}")
        else:
            print("Failed to seed admin: ADMIN role not found")
    else:
        print("Admin user already exists.")

async def main():
    async with AsyncSessionLocal() as session:
        await seed_roles(session)
        await seed_categories(session)
        await seed_sla_policies(session)
        await seed_admin(session)
        print("Database seeding completed successfully.")

if __name__ == "__main__":
    asyncio.run(main())
