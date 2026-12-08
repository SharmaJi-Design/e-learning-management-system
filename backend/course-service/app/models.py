from pydantic import BaseModel
from typing import Optional

class Course(BaseModel):
    id: str
    title: str
    description: str
    duration: str
    price: float
    level: str

class CourseCreate(BaseModel):
    title: str
    description: str
    duration: str
    price: float
    level: str

class CourseUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    duration: Optional[str] = None
    price: Optional[float] = None
    level: Optional[str] = None

class UserProfile(BaseModel):
    email: str
    roles: list[str]
