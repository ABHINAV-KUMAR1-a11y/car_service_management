# app/schemas/vehicle.py

from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class VehicleCreate(BaseModel):
    customer_id: int
    make: str
    model: str
    year: int
    license_plate: str
    color: Optional[str] = None
    vin_number: Optional[str] = None

class VehicleUpdate(BaseModel):
    color: Optional[str] = None
    license_plate: Optional[str] = None

class VehicleResponse(BaseModel):
    id: int
    customer_id: int
    make: str
    model: str
    year: int
    license_plate: str
    color: Optional[str] = None
    vin_number: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}