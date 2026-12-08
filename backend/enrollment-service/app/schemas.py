from pydantic import BaseModel

class EnrollmentCreate(BaseModel):
    course_id: str

class ProgressCreate(BaseModel):
    course_id: str
    lesson_id: str
    percent: float
