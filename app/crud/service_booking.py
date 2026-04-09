import psycopg2
from psycopg2.extras import RealDictCursor
from app.schemas.service_booking import ServiceBookingCreate, ServiceBookingUpdate

def create_booking(conn, booking: ServiceBookingCreate):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                """
                INSERT INTO service_bookings
                    (customer_id, vehicle_id, station_id, service_types, scheduled_at, additional_notes)
                VALUES (%s, %s, %s, %s, %s, %s)
                RETURNING *
                """,
                (
                    booking.customer_id,
                    booking.vehicle_id,
                    booking.station_id,
                    booking.service_types,    # psycopg2 handles list -> PostgreSQL array automatically
                    booking.scheduled_at,
                    booking.additional_notes
                )
            )
            new_booking = cursor.fetchone()
            conn.commit()
            return new_booking
    except psycopg2.Error as e:
        conn.rollback()
        raise e

def get_booking_by_id(conn, booking_id: int):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute("SELECT * FROM service_bookings WHERE id = %s", (booking_id,))
            return cursor.fetchone()
    except psycopg2.Error as e:
        raise e

def get_all_bookings(conn, skip: int = 0, limit: int = 100):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                "SELECT * FROM service_bookings ORDER BY id OFFSET %s LIMIT %s",
                (skip, limit)
            )
            return cursor.fetchall()
    except psycopg2.Error as e:
        raise e

def get_bookings_by_customer(conn, customer_id: int):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                "SELECT * FROM service_bookings WHERE customer_id = %s ORDER BY scheduled_at DESC",
                (customer_id,)
            )
            return cursor.fetchall()
    except psycopg2.Error as e:
        raise e

def get_bookings_by_user(conn, user_id: int):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                """
                SELECT sb.* 
                FROM service_bookings sb
                JOIN customers c ON sb.customer_id = c.id
                WHERE c.user_id = %s
                ORDER BY sb.scheduled_at DESC
                """,
                (user_id,)
            )
            return cursor.fetchall()
    except psycopg2.Error as e:
        raise e

def update_booking(conn, booking_id: int, booking: ServiceBookingUpdate):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            fields = []
            values = []

            if booking.station_id is not None:
                fields.append("station_id = %s")
                values.append(booking.station_id)

            if booking.assigned_staff_id is not None:
                fields.append("assigned_staff_id = %s")
                values.append(booking.assigned_staff_id)

            if booking.service_types is not None:
                fields.append("service_types = %s")
                values.append(booking.service_types)

            if booking.status is not None:
                fields.append("status = %s")
                values.append(booking.status)

            if booking.scheduled_at is not None:
                fields.append("scheduled_at = %s")
                values.append(booking.scheduled_at)

            if booking.additional_notes is not None:
                fields.append("additional_notes = %s")
                values.append(booking.additional_notes)

            if not fields:
                return None

            # Also update the updated_at timestamp
            fields.append("updated_at = NOW()")

            set_clause = ", ".join(fields)
            values.append(booking_id)

            cursor.execute(
                f"UPDATE service_bookings SET {set_clause} WHERE id = %s RETURNING *",
                tuple(values)
            )
            updated = cursor.fetchone()
            conn.commit()
            return updated
    except psycopg2.Error as e:
        conn.rollback()
        raise e

def delete_booking(conn, booking_id: int):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                "DELETE FROM service_bookings WHERE id = %s RETURNING *",
                (booking_id,)
            )
            deleted = cursor.fetchone()
            conn.commit()
            return deleted
    except psycopg2.Error as e:
        conn.rollback()
        raise e