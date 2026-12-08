from pydantic import BaseModel, EmailStr
from typing import List, Optional

class UserProfile(BaseModel):
    email: EmailStr
    roles: List[str]
    full_name: Optional[str] = None
    bio: Optional[str] = None
    preferences: Optional[dict] = None
