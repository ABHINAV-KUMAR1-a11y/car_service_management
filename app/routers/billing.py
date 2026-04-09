from fastapi import APIRouter, Depends, HTTPException
from app.database import get_db
from app.schemas.billing import BillingCreate, BillingUpdate, BillingResponse
from app.crud import billing as billing_crud
from app.crud import quote as quote_crud
from typing import List

router = APIRouter(prefix="/billings", tags=["Billing"])

@router.post("/", response_model=BillingResponse)
def create_billing(billing: BillingCreate, conn=Depends(get_db)):
    """
    Create a bill - only allowed if the quote is approved by customer.
    This enforces the flow: Quote approved -> Then billing created
    """
    # Check that the quote exists and is approved
    quote = quote_crud.get_quote_by_id(conn, billing.quote_id)
    if not quote:
        raise HTTPException(status_code=404, detail="Quote not found")

    if not quote["is_approved_by_customer"]:
        raise HTTPException(
            status_code=400,
            detail="Cannot create billing. Customer has not approved the quote yet."
        )

    # Prevent duplicate billings for the same quote
    existing_bill = billing_crud.get_billing_by_quote(conn, billing.quote_id)
    if existing_bill:
        raise HTTPException(
            status_code=400,
            detail="A bill already exists for this quote."
        )

    return billing_crud.create_billing(conn, billing)

@router.get("/", response_model=List[BillingResponse])
def get_all_billings(skip: int = 0, limit: int = 100, conn=Depends(get_db)):
    return billing_crud.get_all_billings(conn, skip, limit)

@router.get("/{billing_id}", response_model=BillingResponse)
def get_billing(billing_id: int, conn=Depends(get_db)):
    billing = billing_crud.get_billing_by_id(conn, billing_id)
    if not billing:
        raise HTTPException(status_code=404, detail="Billing not found")
    return billing

@router.put("/{billing_id}", response_model=BillingResponse)
def update_billing(billing_id: int, billing: BillingUpdate, conn=Depends(get_db)):
    updated = billing_crud.update_billing(conn, billing_id, billing)
    if not updated:
        raise HTTPException(status_code=404, detail="Billing not found")
    return updated