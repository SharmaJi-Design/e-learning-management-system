import os
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
import httpx

from app.auth import get_current_user, oauth2_scheme
from app.db import get_enrollments_collection, get_progress_collection, init_db
from app.models import Enrollment, EnrollmentCreate, ProgressCreate, UserIdentity

router = APIRouter()

COURSE_SERVICE_URL = os.getenv('COURSE_SERVICE_URL', 'http://localhost:8003/api/courses')
CERTIFICATE_SERVICE_URL = os.getenv('CERTIFICATE_SERVICE_URL', 'http://localhost:8008/api/certificates')

@router.on_event('startup')
async def startup_db():
    await init_db()

@router.post('/enrollments/enroll', response_model=Enrollment)
async def enroll(payload: EnrollmentCreate, user: UserIdentity = Depends(get_current_user)):
    enrollments = get_enrollments_collection()
    existing = await enrollments.find_one({'email': user.email, 'course_id': payload.course_id})
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Already enrolled')

    course_title = None
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(f'{COURSE_SERVICE_URL}/{payload.course_id}', timeout=10.0)
            response.raise_for_status()
            course_title = response.json().get('title')
    except Exception:
        course_title = None

    result = await enrollments.insert_one({
        'email': user.email,
        'course_id': payload.course_id,
        'course_title': course_title,
        'enrolled_at': datetime.utcnow(),
        'completed': False,
        'progress': 0.0
    })
    enrollment = await enrollments.find_one({'_id': result.inserted_id})
    return Enrollment(
        id=str(enrollment['_id']),
        email=enrollment['email'],
        course_id=enrollment['course_id'],
        course_title=enrollment.get('course_title'),
        enrolled_at=enrollment['enrolled_at'],
        completed=enrollment['completed'],
        progress=enrollment['progress']
    )

@router.get('/enrollments/my', response_model=list[Enrollment])
async def my_enrollments(
    user: UserIdentity = Depends(get_current_user),
    token: str = Depends(oauth2_scheme)
):
    enrollments = get_enrollments_collection()
    certificates = await _fetch_all_certificates(token)
    cert_by_course = {cert.get('course_id'): cert for cert in certificates}

    results = []
    async for enrollment in enrollments.find({'email': user.email}):
        certificate = cert_by_course.get(enrollment['course_id'])
        results.append(Enrollment(
            id=str(enrollment['_id']),
            email=enrollment['email'],
            course_id=enrollment['course_id'],
            course_title=enrollment.get('course_title'),
            enrolled_at=enrollment['enrolled_at'],
            completed=enrollment['completed'],
            progress=enrollment['progress'],
            certificate_status=certificate.get('status') if certificate else None
        ))
    return results

@router.get('/enrollments/course/{course_id}', response_model=Enrollment)
async def course_enrollment(
    course_id: str,
    user: UserIdentity = Depends(get_current_user),
    token: str = Depends(oauth2_scheme)
):
    enrollments = get_enrollments_collection()
    enrollment = await enrollments.find_one({'email': user.email, 'course_id': course_id})
    if not enrollment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Not enrolled')
    certificate = await _fetch_certificate_for_course(token, course_id)
    return Enrollment(
        id=str(enrollment['_id']),
        email=enrollment['email'],
        course_id=enrollment['course_id'],
        course_title=enrollment.get('course_title'),
        enrolled_at=enrollment['enrolled_at'],
        completed=enrollment['completed'],
        progress=enrollment['progress'],
        certificate_status=certificate.get('status') if certificate else None
    )

@router.post('/progress', response_model=Enrollment)
async def update_progress(
    payload: ProgressCreate,
    user: UserIdentity = Depends(get_current_user),
    token: str = Depends(oauth2_scheme)
):
    enrollments = get_enrollments_collection()
    progress_collection = get_progress_collection()
    enrollment = await enrollments.find_one({'email': user.email, 'course_id': payload.course_id})
    if not enrollment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Not enrolled in the course')

    if payload.percent < 0 or payload.percent > 100:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Progress must be between 0 and 100')

    await progress_collection.update_one(
        {'email': user.email, 'course_id': payload.course_id, 'lesson_id': payload.lesson_id},
        {'$set': {'percent': payload.percent, 'updated_at': datetime.utcnow()}},
        upsert=True
    )

    total_progress = await _calculate_course_progress(user.email, payload.course_id)
    completed = total_progress >= 100.0
    await enrollments.update_one(
        {'email': user.email, 'course_id': payload.course_id},
        {'$set': {'progress': total_progress, 'completed': completed}}
    )

    if completed and not enrollment.get('completed', False):
        await _create_certificate_for_completion(token, user.email, payload.course_id)

    updated = await enrollments.find_one({'email': user.email, 'course_id': payload.course_id})
    certificate = await _fetch_certificate_for_course(token, payload.course_id)
    return Enrollment(
        id=str(updated['_id']),
        email=updated['email'],
        course_id=updated['course_id'],
        course_title=updated.get('course_title'),
        enrolled_at=updated['enrolled_at'],
        completed=updated['completed'],
        progress=updated['progress'],
        certificate_status=certificate.get('status') if certificate else None
    )


async def _create_certificate_for_completion(token: str, email: str, course_id: str) -> None:
    async with httpx.AsyncClient() as client:
        try:
            response = await client.post(
                CERTIFICATE_SERVICE_URL,
                headers={'Authorization': f'Bearer {token}'},
                json={'course_id': course_id}
            )
            response.raise_for_status()
        except Exception as exc:
            print(f'Failed to create certificate automatically for {email} course {course_id}: {exc}')


async def _fetch_certificate_for_course(token: str, course_id: str) -> dict:
    headers = {'Authorization': f'Bearer {token}'}
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(f'{CERTIFICATE_SERVICE_URL}/my', headers=headers, timeout=10.0)
            response.raise_for_status()
            certificates = response.json()
            for cert in certificates:
                if cert.get('course_id') == course_id:
                    return cert
        except Exception:
            return {}
    return {}


async def _fetch_all_certificates(token: str) -> list[dict]:
    headers = {'Authorization': f'Bearer {token}'}
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(f'{CERTIFICATE_SERVICE_URL}/my', headers=headers, timeout=10.0)
            response.raise_for_status()
            return response.json()
        except Exception:
            return []


async def _calculate_course_progress(email: str, course_id: str) -> float:
    progress_collection = get_progress_collection()
    total = 0.0
    count = 0
    async for entry in progress_collection.find({'email': email, 'course_id': course_id}):
        total += entry.get('percent', 0.0)
        count += 1
    if count == 0:
        return 0.0
    return min(100.0, total / count)
