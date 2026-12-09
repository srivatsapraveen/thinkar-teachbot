import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict, List
from pydantic import BaseModel, Field, Json

class m_circleCreate(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    #circle_id will be the state code, but will be repeated for different partners
    circle_id: str = Field(...)
    circle_name:str=Field(...)
    partner_id:str=Field(...)
    partner_name:str=Field(...)
    
class m_circleUpdate(BaseModel):
    circle_name: Optional[str] = None
    partner_id: Optional[str] = None
    partner_name: Optional[str] = None
