from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from bson import ObjectId

from app.auth import get_current_user
from app.db import init_db, get_quizzes_collection, get_submissions_collection
from app.models import QuizSummary, Quiz, Submission, SubmissionDetail, UserIdentity
from app.schemas import QuizSubmissionPayload, QuizCreate, QuizUpdate

router = APIRouter()

@router.on_event('startup')
async def startup_db():
    await init_db()

@router.get('/quizzes', response_model=list[QuizSummary])
async def list_quizzes():
    quizzes = get_quizzes_collection()
    results = []
    async for quiz in quizzes.find({}):
        results.append(QuizSummary(
            id=str(quiz['_id']),
            title=quiz['title'],
            course_id=quiz['course_id'],
            description=quiz['description'],
            question_count=len(quiz['questions']),
            created_at=quiz['created_at']
        ))
    return results

@router.post('/quizzes', response_model=QuizSummary)
async def create_quiz(payload: QuizCreate, user: UserIdentity = Depends(get_current_user)):
    if 'instructor' not in user.roles and 'admin' not in user.roles:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Not allowed to create quizzes')

    quizzes = get_quizzes_collection()
    # validate questions: ensure correct_choice is a valid index for the choices
    validated_questions = []
    for question in payload.questions:
        choices = question.get('choices')
        if not isinstance(choices, list) or len(choices) == 0:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Each question must have at least one choice')
        # coerce index to int if possible
        try:
            correct_idx = int(question.get('correct_choice'))
        except Exception:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid correct_choice for a question')
        if correct_idx < 0 or correct_idx >= len(choices):
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='correct_choice index out of range for a question')
        validated_questions.append({
            'prompt': question['prompt'],
            'choices': choices,
            'correct_choice': correct_idx
        })

    result = await quizzes.insert_one({
        'title': payload.title,
        'course_id': payload.course_id,
        'description': payload.description,
        'questions': validated_questions,
        'created_at': datetime.utcnow()
    })
    quiz = await quizzes.find_one({'_id': result.inserted_id})
    return QuizSummary(
        id=str(quiz['_id']),
        title=quiz['title'],
        course_id=quiz['course_id'],
        description=quiz['description'],
        question_count=len(quiz['questions']),
        created_at=quiz['created_at']
    )

@router.get('/quizzes/{quiz_id}', response_model=Quiz)
async def get_quiz(quiz_id: str):
    quizzes = get_quizzes_collection()
    try:
        obj_id = ObjectId(quiz_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid quiz ID')
    quiz = await quizzes.find_one({'_id': obj_id})
    if not quiz:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Quiz not found')
    return Quiz(
        id=str(quiz['_id']),
        title=quiz['title'],
        course_id=quiz['course_id'],
        description=quiz['description'],
        questions=[{'prompt': q['prompt'], 'choices': q['choices'], 'correct_choice': q.get('correct_choice')} for q in quiz['questions']],
        created_at=quiz['created_at']
    )


@router.get('/quizzes/{quiz_id}/admin')
async def get_quiz_admin(quiz_id: str, user: UserIdentity = Depends(get_current_user)):
    # admin/instructor-only view that includes `correct_choice` values
    if 'instructor' not in user.roles and 'admin' not in user.roles:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Not allowed to view correct answers')

    quizzes = get_quizzes_collection()
    try:
        obj_id = ObjectId(quiz_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid quiz ID')
    quiz = await quizzes.find_one({'_id': obj_id})
    if not quiz:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Quiz not found')
    return {
        'id': str(quiz['_id']),
        'title': quiz['title'],
        'course_id': quiz['course_id'],
        'description': quiz['description'],
        'questions': quiz['questions'],
        'created_at': quiz['created_at']
    }


@router.patch('/quizzes/{quiz_id}', response_model=QuizSummary)
async def update_quiz(quiz_id: str, payload: dict, user: UserIdentity = Depends(get_current_user)):
    if 'instructor' not in user.roles and 'admin' not in user.roles:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Not allowed to update quizzes')

    quizzes = get_quizzes_collection()
    try:
        obj_id = ObjectId(quiz_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid quiz ID')

    quiz = await quizzes.find_one({'_id': obj_id})
    if not quiz:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Quiz not found')

    update_fields = {}
    if 'title' in payload and payload.get('title') is not None:
        update_fields['title'] = payload.get('title')
    if 'course_id' in payload and payload.get('course_id') is not None:
        update_fields['course_id'] = payload.get('course_id')
    if 'description' in payload and payload.get('description') is not None:
        update_fields['description'] = payload.get('description')

    if 'questions' in payload and payload.get('questions') is not None:
        validated_questions = []
        for question in payload.get('questions'):
            choices = question.get('choices')
            if not isinstance(choices, list) or len(choices) == 0:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Each question must have at least one choice')
            try:
                correct_idx = int(question.get('correct_choice'))
            except Exception:
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid correct_choice for a question')
            if correct_idx < 0 or correct_idx >= len(choices):
                raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='correct_choice index out of range for a question')
            validated_questions.append({
                'prompt': question['prompt'],
                'choices': choices,
                'correct_choice': correct_idx
            })
        update_fields['questions'] = validated_questions

    if update_fields:
        await quizzes.update_one({'_id': obj_id}, {'$set': update_fields})

    updated = await quizzes.find_one({'_id': obj_id})
    return QuizSummary(
        id=str(updated['_id']),
        title=updated['title'],
        course_id=updated['course_id'],
        description=updated['description'],
        question_count=len(updated['questions']),
        created_at=updated['created_at']
    )

@router.delete('/quizzes/{quiz_id}', status_code=status.HTTP_204_NO_CONTENT)
async def delete_quiz(quiz_id: str, user: UserIdentity = Depends(get_current_user)):
    if 'instructor' not in user.roles and 'admin' not in user.roles:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Not allowed to delete quizzes')

    quizzes = get_quizzes_collection()
    try:
        obj_id = ObjectId(quiz_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid quiz ID')
    result = await quizzes.delete_one({'_id': obj_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Quiz not found')
    return

@router.post('/quizzes/{quiz_id}/submissions', response_model=Submission)
async def submit_quiz(
    quiz_id: str,
    payload: QuizSubmissionPayload,
    user: UserIdentity = Depends(get_current_user)
):
    quizzes = get_quizzes_collection()
    submissions = get_submissions_collection()
    try:
        obj_id = ObjectId(quiz_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid quiz ID')
    quiz = await quizzes.find_one({'_id': obj_id})
    if not quiz:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Quiz not found')

    score = 0
    correct_answers = [q['correct_choice'] for q in quiz['questions']]
    for answer in payload.answers:
        if 0 <= answer.question_index < len(correct_answers) and answer.selected_choice == correct_answers[answer.question_index]:
            score += 1

    normalized_score = float(score) / len(correct_answers) * 100 if correct_answers else 0.0
    result = await submissions.insert_one({
        'quiz_id': quiz_id,
        'email': user.email,
        'answers': [a.selected_choice for a in payload.answers],
        'score': normalized_score,
        'submitted_at': datetime.utcnow()
    })
    submission = await submissions.find_one({'_id': result.inserted_id})
    return Submission(
        id=str(submission['_id']),
        quiz_id=submission['quiz_id'],
        email=submission['email'],
        answers=submission['answers'],
        score=submission['score'],
        submitted_at=submission['submitted_at']
    )

@router.get('/quiz-submissions/my', response_model=list[SubmissionDetail])
async def my_submissions(user: UserIdentity = Depends(get_current_user)):
    quizzes = get_quizzes_collection()
    submissions = get_submissions_collection()
    results = []
    async for submission in submissions.find({'email': user.email}):
        try:
            quiz_obj = ObjectId(submission['quiz_id'])
        except Exception:
            continue
        quiz = await quizzes.find_one({'_id': quiz_obj})
        if not quiz:
            continue

        question_results = []
        correct_count = 0
        for index, question in enumerate(quiz['questions']):
            selected_choice = submission['answers'][index] if index < len(submission['answers']) else -1
            is_correct = selected_choice == question.get('correct_choice')
            if is_correct:
                correct_count += 1
            question_results.append({
                'prompt': question['prompt'],
                'choices': question['choices'],
                'correct_choice': question.get('correct_choice', -1),
                'selected_choice': selected_choice,
                'is_correct': is_correct
            })

        results.append(SubmissionDetail(
            id=str(submission['_id']),
            quiz_id=submission['quiz_id'],
            quiz_title=quiz['title'],
            email=submission['email'],
            answers=submission['answers'],
            score=submission['score'],
            submitted_at=submission['submitted_at'],
            questions=question_results,
            correct_count=correct_count,
            incorrect_count=len(question_results) - correct_count
        ))
    return results
