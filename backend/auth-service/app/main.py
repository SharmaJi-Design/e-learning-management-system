from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import router as auth_router
from app.db import init_db

app = FastAPI(
    title='Auth Service',
    description='Authentication microservice for LMS',
    version='0.1.0'
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*']
)

app.include_router(auth_router, prefix='/api/auth')


@app.on_event('startup')
async def startup_db():
    await init_db()

@app.get('/')
async def root():
    return {'status': 'Auth service is running'}
