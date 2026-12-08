from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from bson import ObjectId

from app.auth import get_current_user
from app.db import init_db, get_assignments_collection, get_submissions_collection
from app.models import Assignment, Submission, UserIdentity
from app.schemas import AssignmentCreate, SubmissionCreate, GradeSubmission

router = APIRouter()

@router.on_event('startup')
async def startup_db():
    await init_db()

@router.get('/assignments', response_model=list[Assignment])
async def list_assignments(course_id: str | None = None):
    assignments = get_assignments_collection()
    query = {'course_id': course_id} if course_id else {}
    results = []
    async for assignment in assignments.find(query):
        results.append(Assignment(
            id=str(assignment['_id']),
            course_id=assignment['course_id'],
            title=assignment['title'],
            description=assignment['description'],
            due_date=assignment.get('due_date'),
            points=assignment['points']
        ))
    return results

@router.get('/assignments/{assignment_id}', response_model=Assignment)
async def get_assignment(assignment_id: str):
    assignments = get_assignments_collection()
    try:
        obj_id = ObjectId(assignment_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid assignment ID')
    assignment = await assignments.find_one({'_id': obj_id})
    if not assignment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Assignment not found')
    return Assignment(
        id=str(assignment['_id']),
        course_id=assignment['course_id'],
        title=assignment['title'],
        description=assignment['description'],
        due_date=assignment.get('due_date'),
        points=assignment['points']
    )

@router.post('/assignments', response_model=Assignment)
async def create_assignment(payload: AssignmentCreate, user: UserIdentity = Depends(get_current_user)):
    if 'instructor' not in user.roles and 'admin' not in user.roles:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Not allowed to create assignments')

    assignments = get_assignments_collection()
    result = await assignments.insert_one(payload.dict())
    assignment = await assignments.find_one({'_id': result.inserted_id})
    return Assignment(
        id=str(assignment['_id']),
        course_id=assignment['course_id'],
        title=assignment['title'],
        description=assignment['description'],
        due_date=assignment.get('due_date'),
        points=assignment['points']
    )

@router.patch('/assignments/{assignment_id}', response_model=Assignment)
async def update_assignment(assignment_id: str, payload: AssignmentCreate, user: UserIdentity = Depends(get_current_user)):
    if 'instructor' not in user.roles and 'admin' not in user.roles:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Not allowed to update assignments')

    assignments = get_assignments_collection()
    try:
        obj_id = ObjectId(assignment_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid assignment ID')

    assignment = await assignments.find_one({'_id': obj_id})
    if not assignment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Assignment not found')

    await assignments.update_one(
        {'_id': obj_id},
        {'$set': payload.dict()}
    )
    updated = await assignments.find_one({'_id': obj_id})
    return Assignment(
        id=str(updated['_id']),
        course_id=updated['course_id'],
        title=updated['title'],
        description=updated['description'],
        due_date=updated.get('due_date'),
        points=updated['points']
    )

@router.delete('/assignments/{assignment_id}', response_model=dict)
async def delete_assignment(assignment_id: str, user: UserIdentity = Depends(get_current_user)):
    if 'instructor' not in user.roles and 'admin' not in user.roles:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Not allowed to delete assignments')

    assignments = get_assignments_collection()
    try:
        obj_id = ObjectId(assignment_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid assignment ID')

    result = await assignments.delete_one({'_id': obj_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Assignment not found')

    return {'detail': 'Assignment deleted'}

@router.post('/submissions', response_model=Submission)
async def submit_assignment(payload: SubmissionCreate, user: UserIdentity = Depends(get_current_user)):
    submissions = get_submissions_collection()
    result = await submissions.insert_one({
        'assignment_id': payload.assignment_id,
        'email': user.email,
        'submission_text': payload.submission_text,
        'file_url': payload.file_url,
        'submitted_at': datetime.utcnow(),
        'graded': False,
        'grade': None,
        'feedback': None
    })
    submission = await submissions.find_one({'_id': result.inserted_id})
    return Submission(
        id=str(submission['_id']),
        assignment_id=submission['assignment_id'],
        email=submission['email'],
        submission_text=submission['submission_text'],
        file_url=submission.get('file_url'),
        submitted_at=submission['submitted_at'],
        graded=submission['graded'],
        grade=submission.get('grade'),
        feedback=submission.get('feedback')
    )

@router.get('/submissions', response_model=list[Submission])
async def list_submissions(
    assignment_id: str | None = None,
    graded: bool | None = None,
    user: UserIdentity = Depends(get_current_user)
):
    if 'instructor' not in user.roles and 'admin' not in user.roles:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Not allowed to view all submissions')

    submissions = get_submissions_collection()
    query = {}
    if assignment_id:
        query['assignment_id'] = assignment_id
    if graded is not None:
        query['graded'] = graded

    results = []
    async for submission in submissions.find(query):
        results.append(Submission(
            id=str(submission['_id']),
            assignment_id=submission['assignment_id'],
            email=submission['email'],
            submission_text=submission['submission_text'],
            file_url=submission.get('file_url'),
            submitted_at=submission['submitted_at'],
            graded=submission['graded'],
            grade=submission.get('grade'),
            feedback=submission.get('feedback')
        ))
    return results

@router.get('/submissions/my', response_model=list[Submission])
async def my_submissions(user: UserIdentity = Depends(get_current_user)):
    submissions = get_submissions_collection()
    results = []
    async for submission in submissions.find({'email': user.email}):
        results.append(Submission(
            id=str(submission['_id']),
            assignment_id=submission['assignment_id'],
            email=submission['email'],
            submission_text=submission['submission_text'],
            file_url=submission.get('file_url'),
            submitted_at=submission['submitted_at'],
            graded=submission['graded'],
            grade=submission.get('grade'),
            feedback=submission.get('feedback')
        ))
    return results

@router.post('/submissions/{submission_id}/grade', response_model=Submission)
async def grade_submission(submission_id: str, payload: GradeSubmission, user: UserIdentity = Depends(get_current_user)):
    if 'instructor' not in user.roles and 'admin' not in user.roles:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Not allowed to grade submissions')

    submissions = get_submissions_collection()
    try:
        obj_id = ObjectId(submission_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid submission ID')
    submission = await submissions.find_one({'_id': obj_id})
    if not submission:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Submission not found')

    await submissions.update_one(
        {'_id': obj_id},
        {'$set': {'graded': True, 'grade': payload.grade, 'feedback': payload.feedback}}
    )
    updated = await submissions.find_one({'_id': obj_id})
    return Submission(
        id=str(updated['_id']),
        assignment_id=updated['assignment_id'],
        email=updated['email'],
        submission_text=updated['submission_text'],
        file_url=updated.get('file_url'),
        submitted_at=updated['submitted_at'],
        graded=updated['graded'],
        grade=updated.get('grade'),
        feedback=updated.get('feedback')
    )
