import psycopg2
from app.crud import user as user_crud
from app.schemas.user import UserCreate
from app.database import get_connection

def seed_admin():
    conn = get_connection()
    try:
        admin_email = "admin@gmail.com"
        existing = user_crud.get_user_by_email(conn, admin_email)
        
        if not existing:
            admin_data = UserCreate(
                full_name="System Admin",
                email=admin_email,
                password="admin123",
                role="admin"
            )
            user_crud.create_user(conn, admin_data)
            print(f"Admin user created: {admin_email} / admin123")
        else:
            print("Admin user already exists.")
    finally:
        conn.close()

if __name__ == "__main__":
    seed_admin()
