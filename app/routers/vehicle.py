from fastapi import APIRouter, Depends, HTTPException
from app.database import get_db
from app.schemas.vehicle import VehicleCreate, VehicleUpdate, VehicleResponse
from app.crud import vehicle as vehicle_crud
from typing import List

router = APIRouter(prefix="/vehicles", tags=["Vehicles"])

@router.post("/", response_model=VehicleResponse)
def create_vehicle(vehicle: VehicleCreate, conn=Depends(get_db)):
    return vehicle_crud.create_vehicle(conn, vehicle)

@router.get("/", response_model=List[VehicleResponse])
def get_all_vehicles(skip: int = 0, limit: int = 100, conn=Depends(get_db)):
    return vehicle_crud.get_all_vehicles(conn, skip, limit)

@router.get("/customer/{customer_id}", response_model=List[VehicleResponse])
def get_vehicles_by_customer(customer_id: int, conn=Depends(get_db)):
    return vehicle_crud.get_vehicles_by_customer(conn, customer_id)

@router.get("/{vehicle_id}", response_model=VehicleResponse)
def get_vehicle(vehicle_id: int, conn=Depends(get_db)):
    vehicle = vehicle_crud.get_vehicle_by_id(conn, vehicle_id)
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return vehicle

@router.put("/{vehicle_id}", response_model=VehicleResponse)
def update_vehicle(vehicle_id: int, vehicle: VehicleUpdate, conn=Depends(get_db)):
    updated = vehicle_crud.update_vehicle(conn, vehicle_id, vehicle)
    if not updated:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return updated

@router.delete("/{vehicle_id}")
def delete_vehicle(vehicle_id: int, conn=Depends(get_db)):
    deleted = vehicle_crud.delete_vehicle(conn, vehicle_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return {"message": "Vehicle deleted successfully"}