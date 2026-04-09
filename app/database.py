# app/database.py
# This file manages our direct PostgreSQL connection using psycopg2
# NO SQLAlchemy here - pure psycopg2 only

import psycopg2
# RealDictCursor makes psycopg2 return rows as dictionaries
# e.g., {"id": 1, "name": "Trisha"} instead of (1, "Trisha")
from psycopg2.extras import RealDictCursor
from app.config import settings

def get_connection():
    """
    This function creates and returns a fresh connection to PostgreSQL.
    We call this at the start of every database operation.
    """
    try:
        connection = psycopg2.connect(settings.DATABASE_URL)
        return connection
    except psycopg2.Error as e:
        print(f"Error connecting to database: {e}")
        # Re-raise to be caught or handled by get_db
        raise e

def get_db():
    """
    This is a FastAPI dependency function.
    FastAPI calls this automatically for every request.
    It gives the route a database connection and closes it when done.
    
    'yield' means: give this value to the caller, 
    then when caller is done, come back here and run the finally block.
    """
    from fastapi import HTTPException
    
    # 1. Attempt the connection first
    try:
        connection = get_connection()
    except psycopg2.Error as e:
        # This catches actual connection issues (wrong password, server down)
        raise HTTPException(
            status_code=503, 
            detail="Database connection failed. Please ensure PostgreSQL is running and credentials are correct."
        )

    # 2. Once connected, yield it to the caller
    try:
        yield connection     # Give the connection to the router/crud
    finally:
        # 3. Always close the connection
        connection.close()   # Always close connection when request ends