import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict
from pydantic import BaseModel, Field, Json

class m_sectionCreate(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    grade_id: str = Field(...)
    grade_name:str = Field(...)
    section: str = Field(...)
    org_id: str = Field(...)
    org_name: str = Field(...)
    
class m_sectionUpdate(BaseModel):
    grade_name: Optional[str] = None
    section: Optional[str] = None

 