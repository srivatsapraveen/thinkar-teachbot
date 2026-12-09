import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict
from pydantic import BaseModel, Field, Json

class m_schoolCreate(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    partner_id:str=Field(...)
    partner_name:str=Field(...)
    circle_id:str=Field(...)
    circle_name:str=Field(...)
    district_id:str=Field(...)
    district_name:str=Field(...)
    hub_id:str=Field(...)
    hub_name:str=Field(...)
    school_name: str = Field(...)
    school_code: str = Field(...)
    status_id:str=Field(...)
    status_name:str=Field(...)
    pincode:str= Field(...)
    address:str= Field(...)
           
class m_schoolUpdate(BaseModel):
    school_name: Optional[str] = None
    school_code: Optional[str] = None
    status_id: Optional[str] = None  
    status_name: Optional[str] = None
    pincode:Optional[str] = None
    address:Optional[str] = None
