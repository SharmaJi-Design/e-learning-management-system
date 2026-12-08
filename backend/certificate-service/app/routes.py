from datetime import datetime
import httpx
import os
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from bson import ObjectId

from app.auth import get_current_user, oauth2_scheme
from app.db import init_db, get_certificates_collection
from app.models import Certificate, CertificateCreate, UserIdentity

router = APIRouter()

ENROLLMENT_SERVICE_URL = os.getenv('ENROLLMENT_SERVICE_URL', 'http://localhost:8009/api/enrollments')

@router.on_event('startup')
async def startup_db():
    await init_db()

@router.post('/certificates', response_model=Certificate)
async def create_certificate(
    payload: CertificateCreate,
    user: UserIdentity = Depends(get_current_user),
    token: str = Depends(oauth2_scheme)
):
    certificates = get_certificates_collection()

    if 'instructor' not in user.roles and 'admin' not in user.roles:
        enrollment = await _fetch_enrollment_status(token, payload.course_id)
        if not enrollment.get('completed'):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail='Certificate can only be issued when course completion is confirmed'
            )

    existing = await certificates.find_one({'email': user.email, 'course_id': payload.course_id})
    if existing:
        return Certificate(
            id=str(existing['_id']),
            course_id=existing['course_id'],
            email=existing['email'],
            issued_at=existing['issued_at'],
            status=existing['status']
        )

    result = await certificates.insert_one({
        'course_id': payload.course_id,
        'email': user.email,
        'issued_at': datetime.utcnow(),
        'status': payload.status
    })
    certificate = await certificates.find_one({'_id': result.inserted_id})
    return Certificate(
        id=str(certificate['_id']),
        course_id=certificate['course_id'],
        email=certificate['email'],
        issued_at=certificate['issued_at'],
        status=certificate['status']
    )

async def _fetch_enrollment_status(token: str, course_id: str) -> dict:
    headers = {'Authorization': f'Bearer {token}'}
    async with httpx.AsyncClient() as client:
        response = await client.get(f'{ENROLLMENT_SERVICE_URL}/course/{course_id}', headers=headers, timeout=10.0)
        response.raise_for_status()
        return response.json()

@router.get('/certificates/my', response_model=list[Certificate])
async def my_certificates(user: UserIdentity = Depends(get_current_user)):
    certificates = get_certificates_collection()
    results = []
    async for certificate in certificates.find({'email': user.email}):
        results.append(Certificate(
            id=str(certificate['_id']),
            course_id=certificate['course_id'],
            email=certificate['email'],
            issued_at=certificate['issued_at'],
            status=certificate['status']
        ))
    return results

@router.get('/certificates/{certificate_id}/download')
async def download_certificate(certificate_id: str, user: UserIdentity = Depends(get_current_user)):
    certificates = get_certificates_collection()
    try:
        obj_id = ObjectId(certificate_id)
    except Exception:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Invalid certificate ID')

    certificate = await certificates.find_one({'_id': obj_id, 'email': user.email})
    if not certificate:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Certificate not found')

    content = (
        f"Certificate of Completion\n"
        f"-------------------------\n"
        f"Student: {certificate['email']}\n"
        f"Course ID: {certificate['course_id']}\n"
        f"Issued At: {certificate['issued_at'].isoformat()}\n"
        f"Status: {certificate['status']}\n"
        f"\nCongratulations on completing the course!\n"
    )

    return StreamingResponse(
        iter([content]),
        media_type='text/plain',
        headers={
            'Content-Disposition': f'attachment; filename="certificate-{certificate_id}.txt"'
        }
    )

@router.get('/certificates', response_model=list[Certificate])
async def list_certificates(user: UserIdentity = Depends(get_current_user)):
    if 'instructor' not in user.roles and 'admin' not in user.roles:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Not allowed to view all certificates')
    certificates = get_certificates_collection()
    results = []
    async for certificate in certificates.find({}):
        results.append(Certificate(
            id=str(certificate['_id']),
            course_id=certificate['course_id'],
            email=certificate['email'],
            issued_at=certificate['issued_at'],
            status=certificate['status']
        ))
    return results
