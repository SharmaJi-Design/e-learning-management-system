from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

class UserIdentity(BaseModel):
    email: EmailStr
    roles: list[str]

class Assignment(BaseModel):
    id: str
    course_id: str
    title: str
    description: str
    due_date: Optional[datetime]
    points: float

class Submission(BaseModel):
    id: str
    assignment_id: str
    email: EmailStr
    submission_text: str
    file_url: Optional[str]
    submitted_at: datetime
    graded: bool
    grade: Optional[float]
    feedback: Optional[str]
