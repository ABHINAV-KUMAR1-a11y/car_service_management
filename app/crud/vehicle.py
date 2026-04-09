import psycopg2
from psycopg2.extras import RealDictCursor
from app.schemas.vehicle import VehicleCreate, VehicleUpdate

def create_vehicle(conn, vehicle: VehicleCreate):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                """
                INSERT INTO vehicles (customer_id, make, model, year, license_plate, color, vin_number)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                RETURNING *
                """,
                (vehicle.customer_id, vehicle.make, vehicle.model, vehicle.year,
                 vehicle.license_plate, vehicle.color, vehicle.vin_number)
            )
            new_vehicle = cursor.fetchone()
            conn.commit()
            return new_vehicle
    except psycopg2.Error as e:
        conn.rollback()
        raise e

def get_vehicle_by_id(conn, vehicle_id: int):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute("SELECT * FROM vehicles WHERE id = %s", (vehicle_id,))
            return cursor.fetchone()
    except psycopg2.Error as e:
        raise e

def get_vehicles_by_customer(conn, customer_id: int):
    """Get all vehicles belonging to one customer"""
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                "SELECT * FROM vehicles WHERE customer_id = %s ORDER BY id",
                (customer_id,)
            )
            return cursor.fetchall()
    except psycopg2.Error as e:
        raise e

def get_all_vehicles(conn, skip: int = 0, limit: int = 100):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                "SELECT * FROM vehicles ORDER BY id OFFSET %s LIMIT %s",
                (skip, limit)
            )
            return cursor.fetchall()
    except psycopg2.Error as e:
        raise e

def update_vehicle(conn, vehicle_id: int, vehicle: VehicleUpdate):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            fields = []
            values = []

            if vehicle.color is not None:
                fields.append("color = %s")
                values.append(vehicle.color)

            if vehicle.license_plate is not None:
                fields.append("license_plate = %s")
                values.append(vehicle.license_plate)

            if not fields:
                return None

            set_clause = ", ".join(fields)
            values.append(vehicle_id)

            cursor.execute(
                f"UPDATE vehicles SET {set_clause} WHERE id = %s RETURNING *",
                tuple(values)
            )
            updated = cursor.fetchone()
            conn.commit()
            return updated
    except psycopg2.Error as e:
        conn.rollback()
        raise e

def delete_vehicle(conn, vehicle_id: int):
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute("DELETE FROM vehicles WHERE id = %s RETURNING *", (vehicle_id,))
            deleted = cursor.fetchone()
            conn.commit()
            return deleted
    except psycopg2.Error as e:
        conn.rollback()
        raise e