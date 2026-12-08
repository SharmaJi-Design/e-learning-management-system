from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import List, Optional

class UserIdentity(BaseModel):
    email: EmailStr
    roles: list[str]

class Question(BaseModel):
    prompt: str
    choices: list[str]

class Quiz(BaseModel):
    id: str
    title: str
    course_id: str
    description: str
    questions: list[Question]
    created_at: datetime

class QuizSummary(BaseModel):
    id: str
    title: str
    course_id: str
    description: str
    question_count: int
    created_at: datetime

class Submission(BaseModel):
    id: str
    quiz_id: str
    email: EmailStr
    answers: list[int]
    score: float
    submitted_at: datetime

class QuestionResult(BaseModel):
    prompt: str
    choices: list[str]
    correct_choice: int
    selected_choice: int
    is_correct: bool

class SubmissionDetail(BaseModel):
    id: str
    quiz_id: str
    quiz_title: str
    email: EmailStr
    answers: list[int]
    score: float
    submitted_at: datetime
    questions: list[QuestionResult]
    correct_count: int
    incorrect_count: int
