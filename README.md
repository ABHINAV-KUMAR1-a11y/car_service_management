# Car Service Management System

Built with: Python, FastAPI, PostgreSQL, psycopg2

## Setup Steps

### 1. Create PostgreSQL database
```sql
CREATE DATABASE car_service_db;
```

### 2. Create all tables
```bash
psql -U postgres -d car_service_db -f sql/create_tables.sql
```

### 3. Create virtual environment
```bash
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac/Linux
```

### 4. Install dependencies
```bash
pip install -r requirements.txt
```

### 5. Configure .env file
Copy `.env` and fill in your database password and email credentials.

### 6. Run the server
```bash
uvicorn app.main:app --reload
```

### 7. Open API docs
Visit: http://localhost:8000/docs# car_service_management
