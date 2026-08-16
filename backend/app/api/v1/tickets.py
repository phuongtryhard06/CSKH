from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional

from app.api.deps import get_db, get_current_user
from app.schemas.ticket import TicketCreate, TicketResponse, TicketUpdate
from app.models.user import User
from app.models.ticket import Ticket
from app.services import ticket_service
import shutil
import os
import uuid

router = APIRouter()

@router.post("/", response_model=TicketResponse)
async def create_ticket(
    ticket_in: TicketCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await ticket_service.create_ticket(db, ticket_in.model_dump(), current_user.id)

@router.get("/", response_model=List[TicketResponse])
async def list_tickets(
    skip: int = 0,
    limit: int = 100,
    status: Optional[str] = None,
    category_id: Optional[str] = None,
    priority: Optional[str] = None,
    assigned_agent_id: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from sqlalchemy.future import select
    query = select(Ticket)
    
    if status:
        query = query.where(Ticket.status == status)
    if category_id:
        query = query.where(Ticket.category_id == category_id)
    if priority:
        query = query.where(Ticket.priority == priority)
    if assigned_agent_id:
        query = query.where(Ticket.assigned_agent_id == assigned_agent_id)
        
    query = query.order_by(Ticket.created_at.desc()).offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/{ticket_id}/attachments")
async def upload_attachment(
    ticket_id: str,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from app.models.attachment import Attachment
    
    ticket = await ticket_service.get_ticket_by_id(db, ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
        
    file_ext = os.path.splitext(file.filename)[1]
    safe_filename = f"{uuid.uuid4()}{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, safe_filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    attachment = Attachment(
        ticket_id=ticket.id,
        uploader_id=current_user.id,
        file_name=file.filename,
        file_path=file_path,
        file_type=file.content_type,
        file_size=os.path.getsize(file_path)
    )
    db.add(attachment)
    await db.commit()
    await db.refresh(attachment)
    return {"id": attachment.id, "file_name": attachment.file_name}

@router.get("/{ticket_id}", response_model=TicketResponse)
async def get_ticket(
    ticket_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return await ticket_service.get_ticket_by_id(db, ticket_id)

@router.put("/{ticket_id}", response_model=TicketResponse)
async def update_ticket(
    ticket_id: str,
    ticket_in: TicketUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    ticket = await ticket_service.get_ticket_by_id(db, ticket_id)
    update_data = ticket_in.model_dump(exclude_unset=True)
    
    for field, value in update_data.items():
        setattr(ticket, field, value)
        
    await db.commit()
    await db.refresh(ticket)
    return ticket

from app.ai.triage import ai_triage_ticket
from app.ai.copilot import ai_draft_reply
from app.ai.summarizer import ai_summarize_ticket
from pydantic import BaseModel

class ClassifyRequest(BaseModel):
    description: str

class SuggestReplyRequest(BaseModel):
    ticket_context: str

class SummarizeRequest(BaseModel):
    comments: list[str]

@router.post("/{ticket_id}/classify")
async def classify_ticket_api(
    ticket_id: str,
    request: ClassifyRequest,
    current_user: User = Depends(get_current_user)
):
    result = await ai_triage_ticket(request.description)
    return result

@router.post("/{ticket_id}/suggest-reply")
async def suggest_reply_api(
    ticket_id: str,
    request: SuggestReplyRequest,
    current_user: User = Depends(get_current_user)
):
    result = await ai_draft_reply(request.ticket_context, kb_context="")
    return result

@router.post("/{ticket_id}/summarize")
async def summarize_history_api(
    ticket_id: str,
    request: SummarizeRequest,
    current_user: User = Depends(get_current_user)
):
    history_text = "\n".join(request.comments)
    result = await ai_summarize_ticket(history_text)
    return result
