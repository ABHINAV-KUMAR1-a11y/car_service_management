# app/crud/billing.py

from psycopg2.extras import RealDictCursor
from app.schemas.billing import BillingCreate, BillingUpdate
from decimal import Decimal

def create_billing(conn, billing: BillingCreate):
    """
    Create a bill from an approved quote.
    First we fetch the quote's estimated_amount as the reference quote_amount.
    Then we calculate the discount_amount.
    """
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:

        # Step 1: Get the original quote amount for reference
        cursor.execute(
            "SELECT estimated_amount FROM quotes WHERE id = %s",
            (billing.quote_id,)
        )
        quote = cursor.fetchone()

        if not quote:
            return None

        quote_amount = quote["estimated_amount"]

        # Step 2: Calculate discount amount
        # discount_amount = (final_amount * discount_percentage) / 100
        discount_pct = billing.discount_percentage or Decimal("0.00")
        discount_amount = (billing.final_amount * discount_pct) / Decimal("100")

        # Step 3: Insert the billing record
        cursor.execute(
            """
            INSERT INTO billings
                (quote_id, quote_amount, final_amount, discount_percentage, discount_amount, notes)
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING *
            """,
            (
                billing.quote_id,
                quote_amount,
                billing.final_amount,
                discount_pct,
                discount_amount,
                billing.notes
            )
        )
        new_billing = cursor.fetchone()
        conn.commit()
        return new_billing

def get_billing_by_id(conn, billing_id: int):
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute("SELECT * FROM billings WHERE id = %s", (billing_id,))
        return cursor.fetchone()

def get_billing_by_quote(conn, quote_id: int):
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute("SELECT * FROM billings WHERE quote_id = %s", (quote_id,))
        return cursor.fetchone()

def get_all_billings(conn, skip: int = 0, limit: int = 100):
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            "SELECT * FROM billings ORDER BY id OFFSET %s LIMIT %s",
            (skip, limit)
        )
        return cursor.fetchall()

def update_billing(conn, billing_id: int, billing: BillingUpdate):
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        fields = []
        values = []

        if billing.payment_status is not None:
            fields.append("payment_status = %s")
            values.append(billing.payment_status)

        if billing.notes is not None:
            fields.append("notes = %s")
            values.append(billing.notes)

        if not fields:
            return None

        fields.append("updated_at = NOW()")
        set_clause = ", ".join(fields)
        values.append(billing_id)

        cursor.execute(
            f"UPDATE billings SET {set_clause} WHERE id = %s RETURNING *",
            tuple(values)
        )
        updated = cursor.fetchone()
        conn.commit()
        return updated