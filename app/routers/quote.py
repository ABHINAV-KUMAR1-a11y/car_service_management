from fastapi import APIRouter, Depends, HTTPException
from app.database import get_db
from app.schemas.quote import QuoteCreate, QuoteUpdate, QuoteApproval, QuoteResponse
from app.crud import quote as quote_crud
from app.crud import user as user_crud
from app.utils.email import send_quote_email
from typing import List

router = APIRouter(prefix="/quotes", tags=["Quotes"])

@router.post("/", response_model=QuoteResponse)
def create_quote(quote: QuoteCreate, conn=Depends(get_db)):
    return quote_crud.create_quote(conn, quote)

@router.get("/", response_model=List[QuoteResponse])
def get_all_quotes(skip: int = 0, limit: int = 100, conn=Depends(get_db)):
    return quote_crud.get_all_quotes(conn, skip, limit)

@router.get("/admin/details")
def get_all_quotes_with_details(skip: int = 0, limit: int = 100, conn=Depends(get_db)):
    """Admin view: all quotes joined with customer name, email, booking info"""
    return quote_crud.get_all_quotes_with_details(conn, skip, limit)

@router.get("/customer/{user_id}", response_model=List[QuoteResponse])
def get_quotes_for_customer(user_id: int, conn=Depends(get_db)):
    """Get all quotes belonging to a specific customer (by user_id)"""
    return quote_crud.get_quotes_by_customer_user(conn, user_id)

@router.get("/{quote_id}", response_model=QuoteResponse)
def get_quote(quote_id: int, conn=Depends(get_db)):
    quote = quote_crud.get_quote_by_id(conn, quote_id)
    if not quote:
        raise HTTPException(status_code=404, detail="Quote not found")
    return quote

@router.put("/{quote_id}", response_model=QuoteResponse)
def update_quote(quote_id: int, quote: QuoteUpdate, conn=Depends(get_db)):
    updated = quote_crud.update_quote(conn, quote_id, quote)
    if not updated:
        raise HTTPException(status_code=404, detail="Quote not found")
    return updated

@router.post("/{quote_id}/send", response_model=QuoteResponse)
def send_quote(quote_id: int, conn=Depends(get_db)):
    """
    Mark quote as sent and email it to the customer.
    Joins through booking -> customer -> user to get the email.
    """
    quote = quote_crud.get_quote_by_id(conn, quote_id)
    if not quote:
        raise HTTPException(status_code=404, detail="Quote not found")

    # Update quote status to 'sent'
    updated_quote = quote_crud.send_quote(conn, quote_id)

    # Look up customer email via booking -> customer -> user
    try:
        from psycopg2.extras import RealDictCursor
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(
                """
                SELECT u.full_name, u.email
                FROM service_bookings sb
                JOIN customers c ON sb.customer_id = c.id
                JOIN users u      ON c.user_id = u.id
                WHERE sb.id = %s
                """,
                (quote["booking_id"],)
            )
            customer = cur.fetchone()

        if customer:
            send_quote_email(
                to_email=customer["email"],
                customer_name=customer["full_name"],
                quote_id=quote_id,
                amount=float(updated_quote["estimated_amount"]),
                description=updated_quote["description"]
            )
    except Exception as e:
        # Email failure should not break the API response
        print(f"Email send failed: {e}")

    return updated_quote

@router.post("/{quote_id}/approve", response_model=QuoteResponse)
def approve_quote(quote_id: int, approval: QuoteApproval, conn=Depends(get_db)):
    """Customer approves or rejects the quote"""
    quote = quote_crud.get_quote_by_id(conn, quote_id)
    if not quote:
        raise HTTPException(status_code=404, detail="Quote not found")

    if quote["status"] != "sent":
        raise HTTPException(status_code=400, detail="Quote must be in 'sent' status to approve/reject")

    return quote_crud.approve_or_reject_quote(conn, quote_id, approval)