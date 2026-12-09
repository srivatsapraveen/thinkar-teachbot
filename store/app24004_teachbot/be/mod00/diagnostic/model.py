import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict, List
from pydantic import BaseModel, Field, Json

class m_diagnosticCreate(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    language:str=Field(...)
    speak:str=Field(...)
    
# class m_diagnosticUpdate(BaseModel):
    # language_name: Optional[str] = None
    # speak_name: Optional[str] = None
    