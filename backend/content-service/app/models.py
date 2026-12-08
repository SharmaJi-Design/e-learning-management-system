from pydantic import BaseModel
from typing import Optional

class Lesson(BaseModel):
    id: str
    course_id: str
    title: str
    description: str
    video_url: Optional[str] = None
    reading_content: Optional[str] = None
    duration: str
    content_type: str = "video"  # video, reading, or mixed

class LessonCreate(BaseModel):
    course_id: str
    title: str
    description: str
    video_url: Optional[str] = None
    reading_content: Optional[str] = None
    duration: str
    content_type: str = "video"
