from fastapi import APIRouter, HTTPException, Query
from bson import ObjectId

from app.db import init_db, get_lessons_collection
from app.models import Lesson, LessonCreate

router = APIRouter()

@router.on_event('startup')
async def startup_db():
    await init_db()

@router.get('/lessons', response_model=list[Lesson])
async def list_lessons(course_id: str | None = Query(None)):
    lessons = get_lessons_collection()
    query = {'course_id': course_id} if course_id else {}
    results = []
    async for lesson in lessons.find(query):
        results.append(Lesson(
            id=str(lesson['_id']),
            course_id=lesson['course_id'],
            title=lesson['title'],
            description=lesson['description'],
            video_url=lesson.get('video_url'),
            reading_content=lesson.get('reading_content'),
            duration=lesson['duration'],
            content_type=lesson.get('content_type', 'video')
        ))
    return results
@router.get('/lessons/{lesson_id}', response_model=Lesson)
async def get_lesson(lesson_id: str):
    lessons = get_lessons_collection()
    try:
        obj_id = ObjectId(lesson_id)
    except Exception:
        obj_id = lesson_id
    lesson = await lessons.find_one({'_id': obj_id})
    if not lesson:
        raise HTTPException(status_code=404, detail='Lesson not found')
    return Lesson(
        id=str(lesson['_id']),
        course_id=lesson['course_id'],
        title=lesson['title'],
        description=lesson['description'],
        video_url=lesson.get('video_url'),
        reading_content=lesson.get('reading_content'),
        duration=lesson['duration'],
        content_type=lesson.get('content_type', 'video')
    )

@router.post('/lessons', response_model=Lesson)
async def create_lesson(payload: LessonCreate):
    lessons = get_lessons_collection()
    result = await lessons.insert_one(payload.dict())
    lesson = await lessons.find_one({'_id': result.inserted_id})
    return Lesson(
        id=str(lesson['_id']),
        course_id=lesson['course_id'],
        title=lesson['title'],
        description=lesson['description'],
        video_url=lesson.get('video_url'),
        reading_content=lesson.get('reading_content'),
        duration=lesson['duration'],
        content_type=lesson.get('content_type', 'video')
    )
