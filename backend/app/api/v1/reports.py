from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.api.deps import get_db
from app.models.ticket import Ticket
from typing import Dict, Any

router = APIRouter()

@router.get("/kpi")
async def get_kpi(db: AsyncSession = Depends(get_db)) -> Dict[str, Any]:
    # Total tickets
    total_result = await db.execute(select(func.count(Ticket.id)))
    total_tickets = total_result.scalar_one()

    # Open tickets
    open_result = await db.execute(select(func.count(Ticket.id)).where(Ticket.status.in_(["NEW", "OPEN", "PENDING"])))
    open_tickets = open_result.scalar_one()

    # Closed tickets
    closed_result = await db.execute(select(func.count(Ticket.id)).where(Ticket.status == "CLOSED"))
    closed_tickets = closed_result.scalar_one()

    # AI Handled (where confidence > 0.4)
    ai_result = await db.execute(select(func.count(Ticket.id)).where(Ticket.ai_confidence_score > 0.4))
    ai_handled = ai_result.scalar_one()
    
    # SLA Breached (escalated)
    breached_result = await db.execute(select(func.count(Ticket.id)).where(Ticket.is_escalated == True))
    sla_breached = breached_result.scalar_one()

    return {
        "total_tickets": total_tickets,
        "open_tickets": open_tickets,
        "closed_tickets": closed_tickets,
        "ai_handled": ai_handled,
        "sla_breached": sla_breached
    }

@router.get("/chart-data")
async def get_chart_data(db: AsyncSession = Depends(get_db)) -> Dict[str, Any]:
    # Status distribution
    status_result = await db.execute(select(Ticket.status, func.count(Ticket.id)).group_by(Ticket.status))
    status_distribution = [{"name": row[0], "value": row[1]} for row in status_result.fetchall()]

    # Priority distribution
    priority_result = await db.execute(select(Ticket.priority, func.count(Ticket.id)).group_by(Ticket.priority))
    priority_distribution = [{"name": row[0], "value": row[1]} for row in priority_result.fetchall()]

    return {
        "status_distribution": status_distribution,
        "priority_distribution": priority_distribution
    }
