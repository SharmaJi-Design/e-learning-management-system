from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from app.db import (
    get_courses_collection,
    get_profiles_collection,
    get_certificates_collection,
)
import asyncio
import json

router = APIRouter()


@router.get('/stats')
async def stats():
    courses = get_courses_collection()
    profiles = get_profiles_collection()
    certificates = get_certificates_collection()

    total_courses = await courses.count_documents({})
    total_students = await profiles.count_documents({})
    certificates_issued = await certificates.count_documents({'status': 'issued'})

    return {
        'total_courses': total_courses,
        'active_students': total_students,
        'certificates_issued': certificates_issued,
    }


@router.get('/stream')
async def stream():
    courses = get_courses_collection()
    profiles = get_profiles_collection()
    certificates = get_certificates_collection()

    async def event_generator():
        while True:
            total_courses = await courses.count_documents({})
            total_students = await profiles.count_documents({})
            certificates_issued = await certificates.count_documents({'status': 'issued'})

            payload = {
                'total_courses': total_courses,
                'active_students': total_students,
                'certificates_issued': certificates_issued,
            }
            yield f"data: {json.dumps(payload)}\n\n"
            await asyncio.sleep(2)

    return StreamingResponse(event_generator(), media_type='text/event-stream')
