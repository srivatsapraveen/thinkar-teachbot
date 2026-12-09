import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict
from pydantic import BaseModel, Field, Json

class m_subjectCreate(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    title: str = Field(...)
    desc: str = Field(...)
    learning_name: str = Field(...)
    learning_id: str = Field(...)
    
class  m_subjectUpdate(BaseModel):
    title: Optional[str] = None
    desc: Optional[str] = None
    learning_id: Optional[str] = None
    learning_name: Optional[str] = None