# app/crud/user.py
# CRUD = Create, Read, Update, Delete
# We write raw SQL here using psycopg2 - NO ORM!

import psycopg2
from psycopg2.extras import RealDictCursor
from app.schemas.user import UserCreate, UserUpdate

# passlib is used to hash passwords safely
from passlib.context import CryptContext

# CryptContext with bcrypt: industry standard for password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    """Converts plain password to a secure hash we store in DB"""
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Check if plain password matches the stored hash"""
    return pwd_context.verify(plain_password, hashed_password)

def create_user(conn, user: UserCreate):
    """
    INSERT a new user into the users table.
    conn = psycopg2 connection passed from the router
    user = UserCreate schema with validated data
    """
    try:
        # Hash the password before storing
        hashed = hash_password(user.password)

        # cursor() opens a communication channel with the database
        # RealDictCursor makes results come back as dictionaries
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:

            # %s is a placeholder - psycopg2 fills it in safely
            # This prevents SQL injection attacks
            cursor.execute(
                """
                INSERT INTO users (full_name, email, hashed_password, role)
                VALUES (%s, %s, %s, %s)
                RETURNING *
                """,
                # These values replace the %s placeholders IN ORDER
                (user.full_name, user.email, hashed, user.role)
            )

            # RETURNING * means PostgreSQL gives back the newly created row
            new_user = cursor.fetchone()

            # commit() saves the change to the database permanently
            conn.commit()

            return new_user
    except psycopg2.Error as e:
        conn.rollback()
        raise e


def get_user_by_id(conn, user_id: int):
    """SELECT one user by their id"""
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                "SELECT * FROM users WHERE id = %s",
                (user_id,)   # Note the comma - this makes it a tuple
            )
            return cursor.fetchone()   # Returns one row or None
    except psycopg2.Error as e:
        raise e


def get_user_by_email(conn, email: str):
    """SELECT one user by their email - used for login"""
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                "SELECT * FROM users WHERE email = %s",
                (email,)
            )
            return cursor.fetchone()
    except psycopg2.Error as e:
        raise e


def get_all_users(conn, skip: int = 0, limit: int = 100):
    """
    SELECT all users with pagination.
    skip = how many to skip (for pagination)
    limit = max records to return
    OFFSET skips rows, LIMIT caps the result
    """
    with conn.cursor(cursor_factory=RealDictCursor) as cursor:
        cursor.execute(
            "SELECT * FROM users ORDER BY id OFFSET %s LIMIT %s",
            (skip, limit)
        )
        return cursor.fetchall()   # Returns list of all matching rows


def update_user(conn, user_id: int, user: UserUpdate):
    """UPDATE only the fields that were provided"""
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:

            # We build the SQL dynamically based on what fields were sent
            fields = []    # Will hold "full_name = %s" etc.
            values = []    # Will hold the actual values

            if user.full_name is not None:
                fields.append("full_name = %s")
                values.append(user.full_name)

            if user.is_active is not None:
                fields.append("is_active = %s")
                values.append(user.is_active)

            # If nothing was sent to update, return None
            if not fields:
                return None

            # Join fields with comma: "full_name = %s, is_active = %s"
            set_clause = ", ".join(fields)

            # Add user_id at end for the WHERE clause
            values.append(user_id)

            cursor.execute(
                f"UPDATE users SET {set_clause} WHERE id = %s RETURNING *",
                tuple(values)
            )
            updated_user = cursor.fetchone()
            conn.commit()
            return updated_user
    except psycopg2.Error as e:
        conn.rollback()
        raise e


def delete_user(conn, user_id: int):
    """DELETE a user by id"""
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cursor:
            cursor.execute(
                "DELETE FROM users WHERE id = %s RETURNING *",
                (user_id,)
            )
            deleted = cursor.fetchone()
            conn.commit()
            return deleted
    except psycopg2.Error as e:
        conn.rollback()
        raise e