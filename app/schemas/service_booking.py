# app/schemas/service_booking.py

from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class ServiceBookingCreate(BaseModel):
    customer_id: int
    vehicle_id: int
    station_id: int
    service_types: List[str]          # e.g., ["wash", "maintenance"]
    scheduled_at: datetime
    additional_notes: Optional[str] = None

class ServiceBookingUpdate(BaseModel):
    station_id: Optional[int] = None
    assigned_staff_id: Optional[int] = None
    service_types: Optional[List[str]] = None
    status: Optional[str] = None
    scheduled_at: Optional[datetime] = None
    additional_notes: Optional[str] = None

class ServiceBookingResponse(BaseModel):
    id: int
    customer_id: int
    vehicle_id: int
    station_id: int
    assigned_staff_id: Optional[int] = None
    service_types: List[str]
    status: str
    scheduled_at: datetime
    additional_notes: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}