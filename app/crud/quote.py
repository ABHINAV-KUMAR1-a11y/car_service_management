# app/crud/quote.py

from psycopg2.extras import RealDictCursor
from app.schemas.quote import QuoteCreate, QuoteUpdate, QuoteApproval
from datetime import datetime, timezone

def create_quote(conn, quote: QuoteCreate):
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            """
            INSERT INTO quotes (booking_id, estimated_amount, description)
            VALUES (%s, %s, %s)
            RETURNING *
            """,
            (quote.booking_id, quote.estimated_amount, quote.description)
        )
        new_quote = cursor.fetchone()
        conn.commit()
        return new_quote

def get_quote_by_id(conn, quote_id: int):
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute("SELECT * FROM quotes WHERE id = %s", (quote_id,))
        return cursor.fetchone()

def get_quote_by_booking(conn, booking_id: int):
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            "SELECT * FROM quotes WHERE booking_id = %s",
            (booking_id,)
        )
        return cursor.fetchone()

def get_all_quotes(conn, skip: int = 0, limit: int = 100):
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            "SELECT * FROM quotes ORDER BY id OFFSET %s LIMIT %s",
            (skip, limit)
        )
        return cursor.fetchall()

def get_all_quotes_with_details(conn, skip: int = 0, limit: int = 100):
    """Fetch all quotes joined with booking/customer/user info for admin view"""
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            """
            SELECT
                q.*,
                sb.customer_id,
                sb.vehicle_id,
                sb.service_types,
                u.full_name  AS customer_name,
                u.email      AS customer_email
            FROM quotes q
            JOIN service_bookings sb ON q.booking_id = sb.id
            JOIN customers c         ON sb.customer_id = c.id
            JOIN users u             ON c.user_id = u.id
            ORDER BY q.id DESC
            OFFSET %s LIMIT %s
            """,
            (skip, limit)
        )
        return cursor.fetchall()

def get_quotes_by_customer_user(conn, user_id: int):
    """Fetch all quotes for a customer identified by their user_id"""
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            """
            SELECT
                q.*,
                sb.service_types,
                sb.scheduled_at
            FROM quotes q
            JOIN service_bookings sb ON q.booking_id = sb.id
            JOIN customers c         ON sb.customer_id = c.id
            WHERE c.user_id = %s
            ORDER BY q.id DESC
            """,
            (user_id,)
        )
        return cursor.fetchall()

def send_quote(conn, quote_id: int):
    """Mark quote as sent and record the sent timestamp"""
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            """
            UPDATE quotes
            SET status = 'sent', sent_at = NOW()
            WHERE id = %s
            RETURNING *
            """,
            (quote_id,)
        )
        updated = cursor.fetchone()
        conn.commit()
        return updated

def approve_or_reject_quote(conn, quote_id: int, approval: QuoteApproval):
    """Customer approves or rejects the quote"""
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:

        # If approved=True, status becomes 'approved', else 'rejected'
        new_status = "approved" if approval.is_approved else "rejected"

        cursor.execute(
            """
            UPDATE quotes
            SET status = %s,
                is_approved_by_customer = %s,
                customer_notes = %s,
                responded_at = NOW()
            WHERE id = %s
            RETURNING *
            """,
            (new_status, approval.is_approved, approval.customer_notes, quote_id)
        )
        updated = cursor.fetchone()
        conn.commit()
        return updated

def update_quote(conn, quote_id: int, quote: QuoteUpdate):
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        fields = []
        values = []

        if quote.estimated_amount is not None:
            fields.append("estimated_amount = %s")
            values.append(quote.estimated_amount)

        if quote.description is not None:
            fields.append("description = %s")
            values.append(quote.description)

        if quote.status is not None:
            fields.append("status = %s")
            values.append(quote.status)

        if not fields:
            return None

        set_clause = ", ".join(fields)
        values.append(quote_id)

        cursor.execute(
            f"UPDATE quotes SET {set_clause} WHERE id = %s RETURNING *",
            tuple(values)
        )
        updated = cursor.fetchone()
        conn.commit()
        return updated