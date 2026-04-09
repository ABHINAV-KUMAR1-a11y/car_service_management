# app/schemas/user.py
# Schemas define the SHAPE of data going in and out of the API
# These are NOT database tables - just validation rules

from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

# Base has fields shared by create and response
class UserBase(BaseModel):
    full_name: str
    email: EmailStr      # EmailStr checks it looks like a real email
    role: Optional[str] = "customer"

# Used when CREATING a user - needs password
#inheritance
class UserCreate(UserBase):
    password: str        # Plain password - we hash it in crud

# Used when UPDATING - all fields optional (only update what's sent)
class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    is_active: Optional[bool] = None

# Used for RESPONSE - never include password in response!
class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}