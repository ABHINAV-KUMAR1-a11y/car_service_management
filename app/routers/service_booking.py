from fastapi import APIRouter, Depends, HTTPException
from app.database import get_db
from app.schemas.service_booking import ServiceBookingCreate, ServiceBookingUpdate, ServiceBookingResponse
from app.crud import service_booking as booking_crud
from typing import List

router = APIRouter(prefix="/bookings", tags=["Service Bookings"])

@router.post("/", response_model=ServiceBookingResponse)
def create_booking(booking: ServiceBookingCreate, conn=Depends(get_db)):
    return booking_crud.create_booking(conn, booking)

@router.get("/", response_model=List[ServiceBookingResponse])
def get_all_bookings(skip: int = 0, limit: int = 100, conn=Depends(get_db)):
    return booking_crud.get_all_bookings(conn, skip, limit)

@router.get("/customer/{customer_id}", response_model=List[ServiceBookingResponse])
def get_bookings_by_customer(customer_id: int, conn=Depends(get_db)):
    return booking_crud.get_bookings_by_customer(conn, customer_id)

@router.get("/user/{user_id}", response_model=List[ServiceBookingResponse])
def get_bookings_by_user(user_id: int, conn=Depends(get_db)):
    return booking_crud.get_bookings_by_user(conn, user_id)

@router.get("/{booking_id}", response_model=ServiceBookingResponse)
def get_booking(booking_id: int, conn=Depends(get_db)):
    booking = booking_crud.get_booking_by_id(conn, booking_id)
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    return booking

@router.put("/{booking_id}", response_model=ServiceBookingResponse)
def update_booking(booking_id: int, booking: ServiceBookingUpdate, conn=Depends(get_db)):
    updated = booking_crud.update_booking(conn, booking_id, booking)
    if not updated:
        raise HTTPException(status_code=404, detail="Booking not found")
    return updated

@router.delete("/{booking_id}")
def delete_booking(booking_id: int, conn=Depends(get_db)):
    deleted = booking_crud.delete_booking(conn, booking_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Booking not found")
    return {"message": "Booking deleted successfully"}