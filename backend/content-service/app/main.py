from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import router as content_router

app = FastAPI(
    title='Content Service',
    description='Content microservice for lessons and course modules',
    version='0.1.0'
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*']
)

app.include_router(content_router, prefix='/api/content')

@app.get('/')
async def root():
    return {'status': 'Content service is running'}
