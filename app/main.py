# app/main.py
# This is the ENTRY POINT of the entire application
# When you run 'uvicorn app.main:app', Python starts here

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
import psycopg2

# Import all routers - each one handles a group of URLs
from app.routers import auth, user, customer, vehicle, service_station, service_booking, quote, billing, email_test

# Create the FastAPI application instance
# title and description show up in /docs automatically
app = FastAPI(
    title="Car Service Management System",
    description="A complete system to manage car service bookings, quotes, and billing",
    version="1.0.0"
)

# Global Exception Handler for Database Errors
@app.exception_handler(psycopg2.Error)
async def db_exception_handler(request: Request, exc: psycopg2.Error):
    """
    Catch any PostgreSQL specific errors that weren't caught in the CRUD/Router
    Return a 500 status with an error message.
    """
    return JSONResponse(
        status_code=500,
        content={
            "detail": "A database error occurred",
            "error_type": type(exc).__name__,
            "message": str(exc)
        },
    )

# Register all routers with the app
# This means app now knows about all the URLs in each router
app.include_router(auth.router)
app.include_router(user.router)
app.include_router(customer.router)
app.include_router(vehicle.router)
app.include_router(service_station.router)
app.include_router(service_booking.router)
app.include_router(quote.router)
app.include_router(billing.router)
app.include_router(email_test.router)

# Root endpoint - just to confirm server is running
@app.get("/")
def root():
    return {"message": "Car Service Management System is running!"}