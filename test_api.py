from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

res = client.get("/quotes/customer/16")
print("Quotes 16:", res.status_code)
print("Content:", res.content)

res2 = client.get("/bookings/user/16")
print("\nBookings 16:", res2.status_code)
print("Content:", res2.content)
