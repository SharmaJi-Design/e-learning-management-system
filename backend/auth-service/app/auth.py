import os
import hashlib
from datetime import datetime, timedelta
from typing import Optional

from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from app.db import get_users_collection
from app.models import UserInDB

oauth2_scheme = OAuth2PasswordBearer(tokenUrl='/api/auth/login')

SECRET_KEY = os.getenv('JWT_SECRET', 'supersecretkey')
ALGORITHM = os.getenv('JWT_ALGORITHM', 'HS256')
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv('ACCESS_TOKEN_EXPIRE_MINUTES', 30))

async def authenticate_user(email: str, password: str) -> Optional[UserInDB]:
    users = get_users_collection()
    user_data = await users.find_one({'email': email})
    if not user_data or not verify_password(password, user_data['password']):
        return None
    try:
        return UserInDB(**user_data)
    except Exception as e:
        print(f"Error creating UserInDB: {e}")
        return None

def verify_password(plain_password: str, hashed_password: str) -> bool:
    # For testing: simple SHA256 hash (use bcrypt in production)
    return hashed_password == hashlib.sha256(plain_password.encode()).hexdigest()

def get_password_hash(password: str) -> str:
    # For testing: simple SHA256 hash (use bcrypt in production)
    return hashlib.sha256(password.encode()).hexdigest()

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    try:
        payload = data.copy()
        expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
        payload.update({'exp': expire})
        token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
        return token
    except Exception as e:
        print(f"Error creating token: {e}")
        raise

async def get_current_user(token: str = Depends(oauth2_scheme)) -> UserInDB:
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
    users = get_users_collection()
    user_data = await users.find_one({'email': email})
    if user_data is None:
        raise credentials_exception
    try:
        user = UserInDB(**user_data)
    except Exception as e:
        print(f"Error creating UserInDB: {e}")
        raise credentials_exception
    return user

async def get_current_active_user(current_user: UserInDB = Depends(get_current_user)) -> UserInDB:
    if not current_user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Inactive user')
    return current_user
