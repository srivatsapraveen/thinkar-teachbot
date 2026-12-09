import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict
from pydantic import BaseModel, Field, Json

class m_bookCreate(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    title: str = Field(...)
    imgurl: str = Field(...)
    subject_id: str = Field(...)
    subject_name : str = Field(...)
    grade_id: str = Field(...)
    grade_name: str = Field(...)
    status : str = Field(...)
    desc: str = Field(...)    
    lang_id :Optional[str] = None
    lang_name :Optional[str] = None
    catalog_id:str=Field(...)
    catalog_name:str=Field(...)
    org_id:str=Field(...)
    org_name:str=Field(...)
    year_id:str=Field(...)
    year_name:str=Field(...)
    
class m_bookUpdate(BaseModel):
    title: Optional[str] = None
    desc: Optional[str] = None
    imgurl: Optional[str] = None
    subject_id : Optional[str] = None
    subject_name : Optional[str] = None
    grade_id: Optional[str] = None
    grade_name: Optional[str] = None
    status: Optional[str] = None  
    lang_id: Optional[str] = None
    lang_name: Optional[str] = None
    catalog_id: Optional[str] = None
    catalog_name: Optional[str] = None
    org_id: Optional[str] = None
    org_name: Optional[str] = None
    
 
    