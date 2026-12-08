from pydantic import BaseModel
from typing import List, Optional

class AnswerPayload(BaseModel):
    question_index: int
    selected_choice: int

class QuizSubmissionPayload(BaseModel):
    answers: List[AnswerPayload]

class QuizCreate(BaseModel):
    title: str
    course_id: str
    description: str
    questions: List[dict]

class QuizUpdate(BaseModel):
    title: Optional[str] = None
    course_id: Optional[str] = None
    description: Optional[str] = None
    questions: Optional[List[dict]] = None
