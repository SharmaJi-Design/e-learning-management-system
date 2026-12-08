from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import router as course_router
from app.db import init_db

app = FastAPI(
    title='Course Service',
    description='Course metadata and catalog microservice for LMS',
    version='0.1.0'
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*']
)

app.include_router(course_router, prefix='/api/courses')

@app.on_event('startup')
async def startup():
    """Initialize database on startup"""
    try:
        await init_db()
        print("✓ Course database initialized")
    except Exception as e:
        print(f"✗ Error initializing database: {e}")

@app.get('/')
async def root():
    return {'status': 'Course service is running', 'healthy': True}

@app.get('/health')
async def health():
    """Health check endpoint"""
    try:
        await init_db()
        return {'status': 'healthy', 'service': 'course-service'}
    except Exception as e:
        return {'status': 'unhealthy', 'error': str(e)}
