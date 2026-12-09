import uuid
from uuid import UUID
from datetime import date
from typing import Optional, Dict
from pydantic import BaseModel, Field, Json

class Txt2Trans(BaseModel):
    id: UUID = Field(default_factory=uuid.uuid4, alias="_id")
    from_lang: str = Field(...)
    to_lang: str = Field(...)
    txt_body: str = Field(...)

class AskGPTPayload(BaseModel):
    pre_prompt: str= Field(...)
    post_prompt: str= Field(...)
    q: str= Field(...)
    l: str= Field(...)
    mode: str= Field(...)
    log: str= Field(...)
    grd_id: str= Field(...)
    grd_name: str= Field(...)
    sub_id: str= Field(...)
    sub_name: str= Field(...)
    chap_id: str= Field(...)
    chap_name: str= Field(...)
    image: Optional[str] = None 