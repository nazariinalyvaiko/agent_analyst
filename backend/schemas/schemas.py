from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, EmailStr


class UserBase(BaseModel):
    email: EmailStr
    

class UserCreate(UserBase):
    password: str
    

class UserLogin(UserBase):
    password: str


class PromptRequest(BaseModel):
    prompt: str


class PromptResponse(BaseModel):
    response: str


class UserResponse(UserBase):
    id: int

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenPayload(BaseModel):
    sub: Optional[str] = None
    exp: Optional[datetime] = None