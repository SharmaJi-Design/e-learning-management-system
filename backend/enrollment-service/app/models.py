from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

class UserIdentity(BaseModel):
    email: EmailStr
    roles: list[str]

class Enrollment(BaseModel):
    id: str
    email: EmailStr
    course_id: str
    course_title: Optional[str]
    enrolled_at: datetime
    completed: bool
    progress: float
    certificate_status: Optional[str] = None

class EnrollmentCreate(BaseModel):
    course_id: str

class ProgressCreate(BaseModel):
    course_id: str
    lesson_id: str
    percent: float
