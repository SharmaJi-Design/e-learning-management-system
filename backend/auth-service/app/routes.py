from fastapi import APIRouter, Depends, HTTPException, status
from app.schemas import UserCreate, UserLogin, Token, TokenPayload
from app.auth import authenticate_user, create_access_token, get_current_active_user, get_password_hash
from app.db import init_db, get_users_collection
from app.models import UserInDB
import traceback

router = APIRouter()

@router.on_event('startup')
async def startup_db():
    await init_db()

@router.post('/register', response_model=Token)
async def register(user: UserCreate):
    try:
        users = get_users_collection()
        existing = await users.find_one({'email': user.email})
        if existing:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Email already registered')

        hashed_password = get_password_hash(user.password)
        user_data = {
            'email': user.email,
            'full_name': user.full_name,
            'password': hashed_password,
            'roles': ['student'],
            'is_active': True
        }
        await users.insert_one(user_data)
        access_token = create_access_token(data={'sub': user.email, 'roles': ['student']})
        return {'access_token': access_token, 'token_type': 'bearer'}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Registration error: {e}")
        print(traceback.format_exc())
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.post('/login', response_model=Token)
async def login(form_data: UserLogin):
    try:
        print(f"Login attempt for email: {form_data.email}")
        user = await authenticate_user(form_data.email, form_data.password)
        if not user:
            print(f"Authentication failed for {form_data.email}")
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid credentials')
        print(f"Authentication successful for {form_data.email}, creating token")
        access_token = create_access_token(data={'sub': user.email, 'roles': user.roles})
        return {'access_token': access_token, 'token_type': 'bearer'}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Login error: {e}")
        print(traceback.format_exc())
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

@router.get('/me', response_model=TokenPayload)
async def read_me(current_user: UserInDB = Depends(get_current_active_user)):
    return {
        'sub': current_user.email,
        'roles': current_user.roles,
        'full_name': current_user.full_name,
        'exp': None
    }
