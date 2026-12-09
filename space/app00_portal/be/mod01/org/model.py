import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict
from pydantic import BaseModel, Field, Json

class m_orgCreate(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    org_type_id:str=Field(...) #From a fixed list of org types
    org_type_name:str=Field(...) 
    org_name: str = Field(...)
    org_code:str=Field(...) # Can be domain name or org identified (PAN,SchoolID etc)
    org_district_id: Optional[str] = None
    org_district_name: Optional[str] = None
    org_circle_id: Optional[str] = None
    org_circle_name: Optional[str] = None
    org_partner_id : str = Field(...) # The partner who created this org
    org_partner_name: str = Field(...)
    
class m_orgUpdate(BaseModel):
    org_type_id: Optional[str] = None
    org_type_name: Optional[str] = None
    org_name: Optional[str] = None
    org_code: Optional[str] = None
    org_district_id: Optional[str] = None
    org_district_name: Optional[str] = None
    org_circle_id: Optional[str] = None
    org_circle_name: Optional[str] = None
    org_partner_id: Optional[str] = None
    org_partner_name: Optional[str] = None
    
    



    




