# test_db_connection.py
import sys
import os
from dotenv import load_dotenv
import psycopg2

# Add the current directory to sys.path so we can import 'app'
sys.path.append(os.getcwd())

from app.config import settings

def test_connection():
    print(f"Testing connection with DATABASE_URL: {settings.DATABASE_URL}")
    
    try:
        connection = psycopg2.connect(settings.DATABASE_URL, connect_timeout=5)
        print("\n\u2705 SUCCESS: Database connected successfully!")
        
        with connection.cursor() as cursor:
            cursor.execute("SELECT version();")
            version = cursor.fetchone()
            print(f"PostgreSQL Version: {version[0]}")
            
            # Check if tables exist
            cursor.execute("""
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'public'
            """)
            tables = cursor.fetchall()
            if tables:
                print("\nFound tables:")
                for table in tables:
                    print(f" - {table[0]}")
            else:
                print("\n\u26a0 WARNING: Database is connected, but no tables were found.")
        
        connection.close()
        
    except psycopg2.OperationalError as e:
        print("\n\u274c ERROR: Connection failed!")
        print(f"Reason: {e}")
    except Exception as e:
        print(f"\n\u274c An unexpected error occurred: {e}")

if __name__ == "__main__":
    test_connection()
