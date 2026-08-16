import uuid
from sqlalchemy import Column, String, Text, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from pgvector.sqlalchemy import Vector
from app.models.base import BaseModel

class KnowledgeBase(BaseModel):
    __tablename__ = "knowledge_base"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String(255), nullable=False)
    content = Column(Text, nullable=False)
    category_id = Column(String(36), ForeignKey("categories.id"), nullable=False)
    
    # 1536 is the dimension for OpenAI's text-embedding-ada-002 / text-embedding-3-small
    # If using Google's text-embedding-004, it is 768 dimensions. Adjust as needed.
    embedding = Column(Vector(1536), nullable=True) 
    
    is_published = Column(Boolean, default=True, nullable=False)

    category = relationship("Category", back_populates="kb_articles")
