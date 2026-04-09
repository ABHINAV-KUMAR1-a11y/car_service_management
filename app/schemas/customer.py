# app/schemas/customer.py

from pydantic import BaseModel
from typing import Optional
from datetime import datetime
#inheritance
class CustomerCreate(BaseModel):
    user_id: int
    phone: str
    address: Optional[str] = None

class CustomerUpdate(BaseModel):
    phone: Optional[str] = None
    address: Optional[str] = None

class CustomerResponse(BaseModel):
    id: int
    user_id: int
    phone: str
    address: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}