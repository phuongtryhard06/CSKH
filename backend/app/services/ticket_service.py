import uuid
from datetime import datetime, timezone, timedelta
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, or_
from app.models.ticket import Ticket
from app.models.sla_policy import SLAPolicy
from app.core.exceptions import NotFoundException

async def generate_ticket_code(db: AsyncSession) -> str:
    # A simple ticket code generator e.g. TKT-20230815-XXXX
    date_str = datetime.now(timezone.utc).strftime("%Y%m%d")
    unique_id = str(uuid.uuid4())[:4].upper()
    return f"TKT-{date_str}-{unique_id}"

async def create_ticket(db: AsyncSession, ticket_data: dict, requester_id: str) -> Ticket:
    from app.ai.triage import ai_triage_ticket
    from app.models.category import Category
    from app.models.ai_log import AILog
    from app.ai.pii_masker import PIIMasker
    
    # 1. Run AI Triage
    ai_result = await ai_triage_ticket(ticket_data.get("description", ""))
    
    # Check if confidence is >= 0.4
    if ai_result.confidence_score >= 0.4:
        suggested_priority = ai_result.priority
        category_code = ai_result.category_code
    else:
        # Fallback if AI confidence is low
        suggested_priority = "P3"
        category_code = "UNCATEGORIZED"
        
    # Get Category ID from DB
    cat_query = await db.execute(select(Category).where(Category.code == category_code))
    category = cat_query.scalars().first()
    category_id = category.id if category else None
    
    # Map priority (e.g. P1 -> CRITICAL_P1)
    priority_map = {
        "P1": "CRITICAL_P1",
        "P2": "HIGH_P2",
        "P3": "MEDIUM_P3",
        "P4": "LOW_P4"
    }
    db_priority = priority_map.get(suggested_priority, "MEDIUM_P3")
    
    # Calculate SLA based on mapped priority
    sla_query = await db.execute(select(SLAPolicy).where(SLAPolicy.priority_level == db_priority))
    sla_policy = sla_query.scalars().first()
    
    now = datetime.now(timezone.utc)
    first_response_due = None
    resolution_due = None
    
    if sla_policy:
        first_response_due = now + timedelta(minutes=sla_policy.response_time_minutes)
        resolution_due = now + timedelta(minutes=sla_policy.resolve_time_minutes)
        
    ticket_code = await generate_ticket_code(db)
    
    new_ticket = Ticket(
        ticket_code=ticket_code,
        requester_id=requester_id,
        first_response_due_at=first_response_due,
        resolution_due_at=resolution_due,
        ai_suggested_priority=suggested_priority,
        ai_confidence_score=ai_result.confidence_score,
        priority=suggested_priority,
        category_id=category_id,
        title=ticket_data.get("title", ""),
        description=ticket_data.get("description", ""),
    )
    db.add(new_ticket)
    await db.flush() # Flush to get ticket.id
    
    # Log AI action
    has_pii = PIIMasker.mask_text(ticket_data.get("description", "")) != ticket_data.get("description", "")
    ai_log = AILog(
        ticket_id=new_ticket.id,
        agent_action="TRIAGE",
        prompt_used="TRIAGE_PROMPT",
        ai_response=ai_result.model_dump_json(),
        confidence_score=ai_result.confidence_score,
        pii_detected=has_pii
    )
    db.add(ai_log)
    
    await db.commit()
    await db.refresh(new_ticket)
    return new_ticket

async def get_tickets(db: AsyncSession, skip: int = 0, limit: int = 100):
    result = await db.execute(select(Ticket).order_by(Ticket.created_at.desc()).offset(skip).limit(limit))
    return result.scalars().all()

async def get_ticket_by_id(db: AsyncSession, ticket_id: str) -> Ticket:
    result = await db.execute(select(Ticket).where(Ticket.id == ticket_id))
    ticket = result.scalars().first()
    if not ticket:
        raise NotFoundException("Ticket not found")
    return ticket

async def get_dashboard_stats(db: AsyncSession) -> dict:
    now = datetime.now(timezone.utc)
    
    # NEW tickets count
    new_count = await db.scalar(select(func.count(Ticket.id)).where(Ticket.status == "NEW"))
    
    # PROCESSING tickets count
    processing_count = await db.scalar(select(func.count(Ticket.id)).where(Ticket.status == "PROCESSING"))
    
    # SLA Warning (Due in less than 2 hours but not resolved yet)
    warning_threshold = now + timedelta(hours=2)
    warning_count = await db.scalar(
        select(func.count(Ticket.id))
        .where(Ticket.status.notin_(["RESOLVED", "CLOSED"]))
        .where(Ticket.resolution_due_at > now)
        .where(Ticket.resolution_due_at <= warning_threshold)
    )
    
    # SLA Overdue (Due time passed and not resolved)
    overdue_count = await db.scalar(
        select(func.count(Ticket.id))
        .where(Ticket.status.notin_(["RESOLVED", "CLOSED"]))
        .where(Ticket.resolution_due_at < now)
    )
    
    return {
        "new_tickets": new_count or 0,
        "processing_tickets": processing_count or 0,
        "sla_warning_tickets": warning_count or 0,
        "sla_overdue_tickets": overdue_count or 0
    }
