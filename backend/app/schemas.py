from typing import Optional, List
from pydantic import BaseModel


class DevLoginRequest(BaseModel):
    name: str
    email: str
    picture: Optional[str] = None


class GoogleLoginRequest(BaseModel):
    credential: str  # the signed JWT returned by Google Identity Services


class UpdateUserRequest(BaseModel):
    name: Optional[str] = None


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    picture: Optional[str] = None

    class Config:
        from_attributes = True


class CreateInterviewRequest(BaseModel):
    user_id: int
    role: str
    interview_type: str
    difficulty: str
    total_questions: int = 6


class SubmitAnswerRequest(BaseModel):
    answer: str


class QAOut(BaseModel):
    question_number: int
    topic: Optional[str]
    question: str
    answer: Optional[str]
    overall: Optional[float]

    class Config:
        from_attributes = True


class InterviewOut(BaseModel):
    id: int
    role: str
    interview_type: str
    difficulty: str
    total_questions: int
    status: str
    overall_score: Optional[float]
    category_scores: Optional[dict]
    strengths: Optional[list]
    weaknesses: Optional[list]
    prep_plan: Optional[list]
    qa_pairs: List[QAOut] = []

    class Config:
        from_attributes = True
