import asyncio
from app.database import get_db
from app.routers import quote
from app.routers import service_booking

conn = next(get_db())

try:
    print("User 1 quotes:")
    quotes = quote.get_quotes_for_customer(user_id=1, conn=conn)
    print(quotes)
except Exception as e:
    print("Quotes 1 error:", e)

try:
    print("\nUser 1 bookings:")
    bookings = service_booking.get_bookings_by_user(user_id=1, conn=conn)
    print(bookings)
except Exception as e:
    print("Bookings 1 error:", e)

