import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict
from pydantic import BaseModel, Field, Json

class m_studentCreate(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    display_name: str = Field(...)
    email: Optional[str] = None
    phone: Optional[str] = None
    pwd: Optional[str] = None
    user_id: Optional[str] = None
    org_id:str=Field(...) #ID of the school
    org_name:str=Field(...)
    role_id:str= Field(default="MEMBER")
    role_name:str= Field(default="Member")
    app_role_id:str= Field(default="TEACHER")
    app_role_name:str= Field(default="Teacher")
    circle_id:str=Field(...)
    circle_name:str=Field(...)
    district_id:str=Field(...)
    district_name:str=Field(...)
    hub_id: str=Field(...)
    hub_name: str=Field(...)
    org_partner_id:str=Field(...) #ID of the org
    org_partner_name:str=Field(...)

    dob: Optional[str] = None
    age: Optional[str] = None
    gender_id : Optional[str] = None
    gender_name: Optional[str] = None
    rollno: Optional[str] = None
    grade_id: Optional[str] = None
    grade_name: Optional[str] = None
    section: Optional[str] = None
    
class m_studentUpdate(BaseModel):
    display_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    pwd: Optional[str] = None

    dob: Optional[str] = None
    age: Optional[str] = None
    gender_id: Optional[str] = None
    gender_name: Optional[str] = None
    rollno: Optional[str] = None
    grade_id: Optional[str] = None
    grade_name: Optional[str] = None
    section:Optional[str] = None
