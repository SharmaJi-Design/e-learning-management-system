import os
from jose import JWTError, jwt
from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordBearer
from bson import ObjectId

from app.db import init_db, get_courses_collection
from app.models import Course, CourseCreate, CourseUpdate, UserProfile

SECRET_KEY = os.getenv('JWT_SECRET', 'supersecretkey')
ALGORITHM = os.getenv('JWT_ALGORITHM', 'HS256')
oauth2_scheme = OAuth2PasswordBearer(tokenUrl='/api/auth/login')

router = APIRouter()

async def get_current_user(token: str = Depends(oauth2_scheme)) -> UserProfile:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail='Could not validate credentials',
        headers={'WWW-Authenticate': 'Bearer'}
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get('sub')
        roles = payload.get('roles', [])
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    return UserProfile(email=email, roles=roles)

def require_admin(current_user: UserProfile = Depends(get_current_user)) -> UserProfile:
    if 'admin' not in current_user.roles:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail='Only admins can perform this action'
        )
    return current_user

@router.on_event('startup')
async def startup_db():
    await init_db()

@router.get('/', response_model=list[Course])
async def list_courses():
    try:
        courses = get_courses_collection()
        results = []
        async for course in courses.find({}):
            try:
                results.append(Course(
                    id=str(course['_id']),
                    title=course.get('title', 'Untitled'),
                    description=course.get('description', ''),
                    duration=course.get('duration', ''),
                    price=course.get('price', 0),
                    level=course.get('level', '')
                ))
            except Exception as e:
                print(f"Error creating Course object: {e}, course data: {course}")
                raise
        return results
    except Exception as e:
        print(f"Error in list_courses: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# Accept requests without a trailing slash to avoid redirects that expose
# backend host/port to the browser (which causes CORS issues when Vite
# proxy returns a redirect). This forwards to the primary handler.
@router.get('', response_model=list[Course])
async def list_courses_no_slash():
    return await list_courses()

@router.get('/{course_id}', response_model=Course)
async def get_course(course_id: str):
    courses = get_courses_collection()
    course = await courses.find_one({'_id': ObjectId(course_id)})
    if not course:
        raise HTTPException(status_code=404, detail='Course not found')
    return Course(
        id=str(course['_id']),
        title=course['title'],
        description=course['description'],
        duration=course['duration'],
        price=course['price'],
        level=course['level']
    )

@router.post('/', response_model=Course)
async def create_course(payload: CourseCreate, current_user: UserProfile = Depends(require_admin)):
    courses = get_courses_collection()
    result = await courses.insert_one(payload.dict())
    course = await courses.find_one({'_id': result.inserted_id})
    return Course(
        id=str(course['_id']),
        title=course['title'],
        description=course['description'],
        duration=course['duration'],
        price=course['price'],
        level=course['level']
    )

@router.patch('/{course_id}', response_model=Course)
async def update_course(course_id: str, payload: CourseUpdate, current_user: UserProfile = Depends(require_admin)):
    courses = get_courses_collection()
    course = await courses.find_one({'_id': ObjectId(course_id)})
    if not course:
        raise HTTPException(status_code=404, detail='Course not found')
    
    update_data = {k: v for k, v in payload.dict().items() if v is not None}
    if update_data:
        await courses.update_one({'_id': ObjectId(course_id)}, {'$set': update_data})
    
    updated_course = await courses.find_one({'_id': ObjectId(course_id)})
    return Course(
        id=str(updated_course['_id']),
        title=updated_course['title'],
        description=updated_course['description'],
        duration=updated_course['duration'],
        price=updated_course['price'],
        level=updated_course['level']
    )

@router.delete('/{course_id}')
async def delete_course(course_id: str, current_user: UserProfile = Depends(require_admin)):
    courses = get_courses_collection()
    course = await courses.find_one({'_id': ObjectId(course_id)})
    if not course:
        raise HTTPException(status_code=404, detail='Course not found')
    
    await courses.delete_one({'_id': ObjectId(course_id)})
    return {'message': 'Course deleted successfully'}
