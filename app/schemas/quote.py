# app/schemas/quote.py

from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from decimal import Decimal

class QuoteCreate(BaseModel):
    booking_id: int
    estimated_amount: Decimal
    description: str

class QuoteUpdate(BaseModel):
    estimated_amount: Optional[Decimal] = None
    description: Optional[str] = None
    status: Optional[str] = None

# Schema for customer to approve or reject the quote
class QuoteApproval(BaseModel):
    is_approved: bool               # True = approve, False = reject
    customer_notes: Optional[str] = None

class QuoteResponse(BaseModel):
    id: int
    booking_id: int
    estimated_amount: Decimal
    description: str
    status: str
    is_approved_by_customer: bool
    customer_notes: Optional[str] = None
    sent_at: Optional[datetime] = None
    responded_at: Optional[datetime] = None
    created_at: datetime

    model_config = {"from_attributes": True}