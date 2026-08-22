from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app import models, schemas, ai_service

router = APIRouter(prefix="/interviews", tags=["interviews"])


@router.post("/", response_model=schemas.InterviewOut)
async def create_interview(payload: schemas.CreateInterviewRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).get(payload.user_id)
    if not user:
        raise HTTPException(404, "User not found")

    interview = models.Interview(
        user_id=user.id,
        role=payload.role,
        interview_type=payload.interview_type,
        difficulty=payload.difficulty,
        total_questions=payload.total_questions,
        covered_topics=[],
        weak_topics=[],
        strong_topics=[],
    )
    db.add(interview)
    db.commit()
    db.refresh(interview)

    q = await ai_service.generate_question(
        role=interview.role,
        interview_type=interview.interview_type,
        difficulty=interview.difficulty,
        question_number=1,
        total_questions=interview.total_questions,
        covered_topics=[],
        weak_topics=[],
    )
    qa = models.QAPair(
        interview_id=interview.id,
        question_number=1,
        topic=q.get("topic"),
        question=q["question"],
    )
    db.add(qa)
    db.commit()
    db.refresh(interview)
    return interview


@router.get("/{interview_id}", response_model=schemas.InterviewOut)
def get_interview(interview_id: int, db: Session = Depends(get_db)):
    interview = db.query(models.Interview).get(interview_id)
    if not interview:
        raise HTTPException(404, "Interview not found")
    return interview


@router.post("/{interview_id}/answer", response_model=schemas.InterviewOut)
async def submit_answer(interview_id: int, payload: schemas.SubmitAnswerRequest, db: Session = Depends(get_db)):
    interview = db.query(models.Interview).get(interview_id)
    if not interview:
        raise HTTPException(404, "Interview not found")
    if interview.status == "completed":
        raise HTTPException(400, "Interview already completed")

    current_qa = interview.qa_pairs[-1]
    if current_qa.answer is not None:
        raise HTTPException(400, "Current question already answered")

    evaluation = await ai_service.evaluate_answer(
        role=interview.role,
        question=current_qa.question,
        topic=current_qa.topic or "",
        answer=payload.answer,
        difficulty=interview.difficulty,
    )

    current_qa.answer = payload.answer
    current_qa.technical_correctness = evaluation["technical_correctness"]
    current_qa.communication = evaluation["communication"]
    current_qa.relevance = evaluation["relevance"]
    current_qa.structure = evaluation["structure"]
    current_qa.confidence = evaluation["confidence"]
    current_qa.overall = evaluation["overall"]
    current_qa.strengths = evaluation.get("strengths", [])
    current_qa.weaknesses = evaluation.get("weaknesses", [])
    current_qa.next_action = evaluation.get("next_action")

    # adapt difficulty
    overall = evaluation["overall"]
    if overall >= 7.5:
        interview.difficulty = "Advanced"
    elif overall <= 4:
        interview.difficulty = "Beginner"
    else:
        interview.difficulty = "Intermediate"

    covered = list(interview.covered_topics or [])
    weak = list(interview.weak_topics or [])
    strong = list(interview.strong_topics or [])
    if current_qa.topic:
        covered.append(current_qa.topic)
        if overall < 5.5 and current_qa.topic not in weak:
            weak.append(current_qa.topic)
        if overall >= 7.5 and current_qa.topic not in strong:
            strong.append(current_qa.topic)
    interview.covered_topics = covered
    interview.weak_topics = weak
    interview.strong_topics = strong

    db.commit()

    next_number = current_qa.question_number + 1
    if next_number > interview.total_questions:
        # interview finished - build final report
        qa_history = [
            {
                "question": qa.question,
                "topic": qa.topic,
                "answer": qa.answer,
                "overall": qa.overall,
                "technical_correctness": qa.technical_correctness,
                "communication": qa.communication,
                "relevance": qa.relevance,
                "structure": qa.structure,
                "confidence": qa.confidence,
            }
            for qa in interview.qa_pairs
        ]
        report = await ai_service.generate_report(
            role=interview.role,
            interview_type=interview.interview_type,
            covered_topics=covered,
            weak_topics=weak,
            strong_topics=strong,
            qa_history=qa_history,
        )
        interview.overall_score = report["overall_score"]
        interview.category_scores = report["category_scores"]
        interview.strengths = report["strengths"]
        interview.weaknesses = report["weaknesses"]
        interview.prep_plan = report["plan"]
        interview.status = "completed"
        db.commit()
    else:
        q = await ai_service.generate_question(
            role=interview.role,
            interview_type=interview.interview_type,
            difficulty=interview.difficulty,
            question_number=next_number,
            total_questions=interview.total_questions,
            covered_topics=covered,
            weak_topics=weak,
        )
        next_qa = models.QAPair(
            interview_id=interview.id,
            question_number=next_number,
            topic=q.get("topic"),
            question=q["question"],
        )
        db.add(next_qa)
        db.commit()

    db.refresh(interview)
    return interview


@router.get("/history/{user_id}", response_model=list[schemas.InterviewOut])
def get_history(user_id: int, db: Session = Depends(get_db)):
    return (
        db.query(models.Interview)
        .filter(models.Interview.user_id == user_id)
        .order_by(models.Interview.created_at.desc())
        .all()
    )
