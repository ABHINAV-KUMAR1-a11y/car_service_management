import psycopg2
from psycopg2.extras import RealDictCursor
from app.schemas.customer import CustomerCreate, CustomerUpdate

def create_customer(conn, customer: CustomerCreate):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                """
                INSERT INTO customers (user_id, phone, address)
                VALUES (%s, %s, %s)
                RETURNING *
                """,
                (customer.user_id, customer.phone, customer.address)
            )
            new_customer = cursor.fetchone()
            conn.commit()
            return new_customer
    except psycopg2.Error as e:
        conn.rollback()
        raise e

def get_customer_by_id(conn, customer_id: int):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                "SELECT * FROM customers WHERE id = %s",
                (customer_id,)
            )
            return cursor.fetchone()
    except psycopg2.Error as e:
        raise e
[]
def get_customer_by_user_id(conn, user_id: int):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                "SELECT * FROM customers WHERE user_id = %s",
                (user_id,)
            )
            return cursor.fetchone()
    except psycopg2.Error as e:
        raise e

def get_all_customers(conn, skip: int = 0, limit: int = 100):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                "SELECT * FROM customers ORDER BY id OFFSET %s LIMIT %s",
                (skip, limit)
            )
            return cursor.fetchall()
    except psycopg2.Error as e:
        raise e

def update_customer(conn, customer_id: int, customer: CustomerUpdate):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            fields = []
            values = []

            if customer.phone is not None:
                fields.append("phone = %s")
                values.append(customer.phone)

            if customer.address is not None:
                fields.append("address = %s")
                values.append(customer.address)

            if not fields:
                return None

            set_clause = ", ".join(fields)
            values.append(customer_id)

            cursor.execute(
                f"UPDATE customers SET {set_clause} WHERE id = %s RETURNING *",
                tuple(values)
            )
            updated = cursor.fetchone()
            conn.commit()
            return updated
    except psycopg2.Error as e:
        conn.rollback()
        raise e

def delete_customer(conn, customer_id: int):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                "DELETE FROM customers WHERE id = %s RETURNING *",
                (customer_id,)
            )
            deleted = cursor.fetchone()
            conn.commit()
            return deleted
    except psycopg2.Error as e:
        conn.rollback()
        raise e