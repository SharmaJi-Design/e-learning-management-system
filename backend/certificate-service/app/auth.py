import os
from typing import Optional

from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from app.models import UserIdentity

SECRET_KEY = os.getenv('JWT_SECRET', 'supersecretkey')
ALGORITHM = os.getenv('JWT_ALGORITHM', 'HS256')
oauth2_scheme = OAuth2PasswordBearer(tokenUrl='/api/auth/login')

async def get_current_user(token: str = Depends(oauth2_scheme)) -> UserIdentity:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail='Could not validate credentials',
        headers={'WWW-Authenticate': 'Bearer'}
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: Optional[str] = payload.get('sub')
        roles = payload.get('roles', [])
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    return UserIdentity(email=email, roles=roles)
