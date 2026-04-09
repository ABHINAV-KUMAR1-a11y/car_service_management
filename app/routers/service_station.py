from fastapi import APIRouter, Depends, HTTPException
from app.database import get_db
from app.schemas.service_station import ServiceStationCreate, ServiceStationUpdate, ServiceStationResponse
from app.crud import service_station as station_crud
from typing import List

router = APIRouter(prefix="/stations", tags=["Service Stations"])

@router.post("/", response_model=ServiceStationResponse)
def create_station(station: ServiceStationCreate, conn=Depends(get_db)):
    return station_crud.create_station(conn, station)

@router.get("/", response_model=List[ServiceStationResponse])
def get_all_stations(skip: int = 0, limit: int = 100, conn=Depends(get_db)):
    return station_crud.get_all_stations(conn, skip, limit)

@router.get("/{station_id}", response_model=ServiceStationResponse)
def get_station(station_id: int, conn=Depends(get_db)):
    station = station_crud.get_station_by_id(conn, station_id)
    if not station:
        raise HTTPException(status_code=404, detail="Station not found")
    return station

@router.put("/{station_id}", response_model=ServiceStationResponse)
def update_station(station_id: int, station: ServiceStationUpdate, conn=Depends(get_db)):
    updated = station_crud.update_station(conn, station_id, station)
    if not updated:
        raise HTTPException(status_code=404, detail="Station not found")
    return updated

@router.delete("/{station_id}")
def delete_station(station_id: int, conn=Depends(get_db)):
    deleted = station_crud.delete_station(conn, station_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Station not found")
    return {"message": "Station deleted successfully"}