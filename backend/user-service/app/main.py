from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import router as user_router
from app.db import init_db

app = FastAPI(
    title='User Service',
    description='User profile microservice for LMS',
    version='0.1.0'
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*']
)

app.include_router(user_router, prefix='/api/users')

@app.on_event('startup')
async def startup():
    """Initialize database on startup"""
    try:
        await init_db()
        print("✓ User database initialized")
    except Exception as e:
        print(f"✗ Error initializing database: {e}")

@app.get('/')
async def root():
    return {'status': 'User service is running', 'healthy': True}

@app.get('/health')
async def health():
    """Health check endpoint"""
    return {'status': 'healthy', 'service': 'user-service'}
