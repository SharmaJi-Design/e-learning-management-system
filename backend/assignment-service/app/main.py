from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import router as assignment_router

app = FastAPI(
    title='Assignment Service',
    description='Assignment and submission microservice for LMS',
    version='0.1.0'
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*']
)

app.include_router(assignment_router, prefix='/api')

@app.get('/')
async def root():
    return {'status': 'Assignment service is running'}
