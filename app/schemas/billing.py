# app/schemas/billing.py

from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from decimal import Decimal

class BillingCreate(BaseModel):
    quote_id: int
    final_amount: Decimal
    discount_percentage: Optional[Decimal] = Decimal("0.00")
    notes: Optional[str] = None

class BillingUpdate(BaseModel):
    payment_status: Optional[str] = None
    notes: Optional[str] = None

class BillingResponse(BaseModel):
    id: int
    quote_id: int
    quote_amount: Decimal
    final_amount: Decimal
    discount_percentage: Decimal
    discount_amount: Decimal
    notes: Optional[str] = None
    payment_status: str
    created_at: datetime

    model_config = {"from_attributes": True}