import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict, List
from pydantic import BaseModel, Field, Json

class m_hubCreate(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    hub_name:str=Field(...)
    partner_id:str=Field(...)
    partner_name:str=Field(...)
    circle_id:str=Field(...)
    circle_name:str=Field(...)
    district_id:str=Field(...)
    district_name:str=Field(...)
 
class m_hubUpdate(BaseModel):
    hub_name: Optional[str] = None
    partner_id: Optional[str] = None
    partner_name: Optional[str] = None
    circle_id: Optional[str] = None
    circle_name: Optional[str] = None
    district_id: Optional[str] = None
    district_name: Optional[str] = None
    

