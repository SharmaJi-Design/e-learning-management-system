from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

class AssignmentCreate(BaseModel):
    course_id: str
    title: str
    description: str
    due_date: Optional[datetime]
    points: float

class SubmissionCreate(BaseModel):
    assignment_id: str
    submission_text: str
    file_url: Optional[str] = None

class GradeSubmission(BaseModel):
    grade: float
    feedback: Optional[str] = None
