import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict
from pydantic import BaseModel, Field, Json

class m_userAccount(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    display_name: str = Field(...)
    email:str= Field(...)
    phone:str= Field(...)
    pwd:str= Field(...)

class m_userCreate(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    user_id : str = Field(...)
    display_name: str = Field(...)
    email:str= Field(...)
    phone:str= Field(...)
    pwd:str= Field(...)
    circle_id: Optional[str] = None
    circle_name: Optional[str] = None
    district_id: Optional[str] = None
    district_name: Optional[str] = None
    org_id:UUID = Field(...)
    org_name:str = Field(...)   
    role_id:str= Field(...)
    role_name:str= Field(...)
    org_partner_id : str = Field(...)
    org_partner_name: str = Field(...)
    # app_id:str= Field(...)
    # app_name:str= Field(...)
    
    
class m_userUpdate(BaseModel):
    user_id : Optional[str] = None
    display_name: Optional[str] = None
    email:Optional[str] = None
    phone:Optional[str] = None
    pwd: Optional[str] = None
    org_id:Optional[UUID] = None
    org_name:Optional[str] = None
    role_id:Optional[str] = None
    role_name:Optional[str] = None
    org_partner_id: Optional[str] = None
    org_partner_name: Optional[str] = None
    circle_id: Optional[str] = None
    circle_name: Optional[str] = None
    district_id: Optional[str] = None
    district_name: Optional[str] = None
    
   