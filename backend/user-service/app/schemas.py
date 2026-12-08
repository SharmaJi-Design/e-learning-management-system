from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional

class UserProfileResponse(BaseModel):
    email: EmailStr
    roles: list[str]
    full_name: Optional[str] = None
    username: Optional[str] = None
    avatar_url: Optional[str] = None
    selected_course: Optional[str] = None
    bio: Optional[str] = None
    date_of_birth: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    address: Optional[str] = None
    gender: Optional[str] = None
    likes: int = 0
    dislikes: int = 0
    followers_count: int = 0
    following_count: int = 0
    preferences: Optional[dict]


class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    username: Optional[str] = None
    avatar_url: Optional[str] = None
    selected_course: Optional[str] = None
    bio: Optional[str] = None
    date_of_birth: Optional[str] = None
    country: Optional[str] = None
    city: Optional[str] = None
    address: Optional[str] = None
    gender: Optional[str] = None

    @field_validator('avatar_url')
    @classmethod
    def validate_avatar_url(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        # Limit avatar_url (data URL) to roughly 1 MB to avoid excessive storage
        if len(v) > 1000000:  # ~1 MB
            raise ValueError(
                'Image is too large. Please compress or resize the image to under 1 MB.'
            )
        return v
