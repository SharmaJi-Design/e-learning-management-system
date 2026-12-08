from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import List, Optional

class UserInDB(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    roles: List[str]
    is_active: bool
    id: Optional[str] = Field(None, alias="_id")
    
    model_config = ConfigDict(
        populate_by_name=True,
        extra='allow'
    )
