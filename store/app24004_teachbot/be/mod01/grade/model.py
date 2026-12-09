import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict
from pydantic import BaseModel, Field, Json

class m_gradeCreate(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    ngo_id: str = Field(...)
    org_id: str = Field(...)
    title: str = Field(...)
    desc: str = Field(...)
    
class m_gradeUpdate(BaseModel):
    ngo_id: Optional[str] = None
    org_id: Optional[str] = None
    title: Optional[str] = None
    desc: Optional[str] = None
    
 
    