import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict, List
from pydantic import BaseModel, Field, Json

class m_libraryCreate(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    catalog_name:str=Field(...)
    language_id:str=Field(...)
    language_name:str=Field(...)
    access_id:str=Field(...)
    access_name:str=Field(...)
    partner_id:str=Field(...)
    partner_name:str=Field(...)
    # catalog_key:str=Field(...)
 
class m_libraryUpdate(BaseModel):
    catalog_name: Optional[str] = None
    access_id: Optional[str] = None
    access_name: Optional[str] = None
    language_id: Optional[str] = None
    language_name: Optional[str] = None
    partner_id: Optional[str] = None
    partner_name: Optional[str] = None
