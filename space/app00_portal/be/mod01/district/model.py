import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict
from pydantic import BaseModel, Field, Json

class m_districtCreate(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    state_code:str=Field(...)
    state_name:str=Field(...)
    district_code:str=Field(...)
    district_name:str=Field(...)
    p_district_code:str=Field(...)
    p_district_name:str=Field(...)
    
class m_districtUpdate(BaseModel):
    state_code:Optional[str] = None
    state_name:Optional[str] = None
    district_code: Optional[str] = None
    district_name: Optional[str] = None
    p_district_code: Optional[str] = None
    p_district_name: Optional[str] = None
    
