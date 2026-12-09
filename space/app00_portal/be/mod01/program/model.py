import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict
from pydantic import BaseModel, Field, Json

class m_programCreate(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    # program_name:str=Field(...)
    prog_id:str=Field(...)
    prog_name:str=Field(...)
    org_type_id:str=Field(...) #From a fixed list of org types
    org_type_name:str=Field(...) 
    org_id:str=Field(...)
    org_name:str=Field(...)
    app_id:Optional[str] = None
    app_name:Optional[str] = None
    status_id: str = Field(...)
    status_name: str = Field(...)
    #org_partner_id : UUID = Field(...)
    #org_partner_name: str = Field(...)
    circle_id: Optional[str] = None
    circle_name: Optional[str] = None
    district_id: Optional[str] = None
    district_name: Optional[str] = None
    
    
class m_programUpdate(BaseModel):
    prog_id: Optional[str] = None
    prog_name: Optional[str] = None
    org_type_id: Optional[str] = None
    org_type_name: Optional[str] = None
    org_id: Optional[str] = None
    org_name: Optional[str] = None
    app_id: Optional[str] = None
    app_name: Optional[str] = None
    status_id: Optional[str] = None
    status_name: Optional[str] = None
    #org_partner_id: Optional[UUID] = None
    #org_partner_name: Optional[str] = None
    district_id: Optional[str] = None
    district_name: Optional[str] = None
    
    
