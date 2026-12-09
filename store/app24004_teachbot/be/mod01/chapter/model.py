import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict
from pydantic import BaseModel, Field, Json

class m_chapterCreate(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    title: str = Field(...)
    grade_id: str = Field(...)
    grade_name: str = Field(...) 
    status_id: str = Field(...)
    status_name: str = Field(...) 
    subject_id: str = Field(...)    
    subject_name : str = Field(...) 
    book_id : str = Field(...)
    book_name : str = Field(...)
    desc: str = Field(...)
    prompt: str = Field(...)
    docurl: str = Field(...)
    vidurl: str = Field(...)
    markdownurl: str = Field(...)
    
class m_chapterUpdate(BaseModel):
    title: Optional[str] = None
    subject_id: Optional[str] = None
    subject_name:Optional[str] = None
    grade_id: Optional[str] = None
    grade_name: Optional[str] = None
    desc: Optional[str] = None
    docurl: Optional[str] = None
    vidurl: Optional[str] = None
    markdownurl: Optional[str] = None
    prompt: Optional[str] = None
    

    

    