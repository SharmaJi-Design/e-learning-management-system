from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

class UserIdentity(BaseModel):
    email: EmailStr
    roles: list[str]

class Certificate(BaseModel):
    id: str
    course_id: str
    email: EmailStr
    issued_at: datetime
    status: str

class CertificateCreate(BaseModel):
    course_id: str
    status: Optional[str] = 'issued'
