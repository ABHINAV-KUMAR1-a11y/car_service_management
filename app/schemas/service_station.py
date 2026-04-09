# app/schemas/service_station.py

from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ServiceStationCreate(BaseModel):
    name: str
    address: str
    city: str
    phone: Optional[str] = None
    email: Optional[str] = None

class ServiceStationUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    is_active: Optional[bool] = None

class ServiceStationResponse(BaseModel):
    id: int
    name: str
    address: str
    city: str
    phone: Optional[str] = None
    email: Optional[str] = None
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}