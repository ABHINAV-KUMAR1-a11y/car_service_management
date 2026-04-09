# app/crud/service_station.py

from psycopg2.extras import RealDictCursor
from app.schemas.service_station import ServiceStationCreate, ServiceStationUpdate

def create_station(conn, station: ServiceStationCreate):
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            """
            INSERT INTO service_stations (name, address, city, phone, email)
            VALUES (%s, %s, %s, %s, %s)
            RETURNING *
            """,
            (station.name, station.address, station.city, station.phone, station.email)
        )
        new_station = cursor.fetchone()
        conn.commit()
        return new_station

def get_station_by_id(conn, station_id: int):
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute("SELECT * FROM service_stations WHERE id = %s", (station_id,))
        return cursor.fetchone()

def get_all_stations(conn, skip: int = 0, limit: int = 100):
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            "SELECT * FROM service_stations WHERE is_active = TRUE ORDER BY id OFFSET %s LIMIT %s",
            (skip, limit)
        )
        return cursor.fetchall()

def update_station(conn, station_id: int, station: ServiceStationUpdate):
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        fields = []
        values = []

        if station.name is not None:
            fields.append("name = %s")
            values.append(station.name)

        if station.address is not None:
            fields.append("address = %s")
            values.append(station.address)

        if station.city is not None:
            fields.append("city = %s")
            values.append(station.city)

        if station.phone is not None:
            fields.append("phone = %s")
            values.append(station.phone)

        if station.email is not None:
            fields.append("email = %s")
            values.append(station.email)

        if station.is_active is not None:
            fields.append("is_active = %s")
            values.append(station.is_active)

        if not fields:
            return None

        set_clause = ", ".join(fields)
        values.append(station_id)

        cursor.execute(
            f"UPDATE service_stations SET {set_clause} WHERE id = %s RETURNING *",
            tuple(values)
        )
        updated = cursor.fetchone()
        conn.commit()
        return updated

def delete_station(conn, station_id: int):
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            "UPDATE service_stations SET is_active = FALSE WHERE id = %s RETURNING *",
            (station_id,)
        )
        deleted = cursor.fetchone()
        conn.commit()
        return deleted