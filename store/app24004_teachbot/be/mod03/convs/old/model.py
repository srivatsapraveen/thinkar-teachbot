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

