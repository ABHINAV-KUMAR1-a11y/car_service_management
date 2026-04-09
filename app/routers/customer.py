from fastapi import APIRouter, Depends, HTTPException
from app.database import get_db
from app.schemas.customer import CustomerCreate, CustomerUpdate, CustomerResponse
from app.crud import customer as customer_crud
from typing import List

router = APIRouter(prefix="/customers", tags=["Customers"])

@router.post("/", response_model=CustomerResponse)
def create_customer(customer: CustomerCreate, conn=Depends(get_db)):
    return customer_crud.create_customer(conn, customer)

@router.get("/", response_model=List[CustomerResponse])
def get_all_customers(skip: int = 0, limit: int = 100, conn=Depends(get_db)):
    return customer_crud.get_all_customers(conn, skip, limit)

@router.get("/{customer_id}", response_model=CustomerResponse)
def get_customer(customer_id: int, conn=Depends(get_db)):
    customer = customer_crud.get_customer_by_id(conn, customer_id)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer

@router.get("/user/{user_id}", response_model=CustomerResponse)
def get_customer_by_user(user_id: int, conn=Depends(get_db)):
    customer = customer_crud.get_customer_by_user_id(conn, user_id)
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer

@router.put("/{customer_id}", response_model=CustomerResponse)
def update_customer(customer_id: int, customer: CustomerUpdate, conn=Depends(get_db)):
    updated = customer_crud.update_customer(conn, customer_id, customer)
    if not updated:
        raise HTTPException(status_code=404, detail="Customer not found")
    return updated

@router.delete("/{customer_id}")
def delete_customer(customer_id: int, conn=Depends(get_db)):
    deleted = customer_crud.delete_customer(conn, customer_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Customer not found")
    return {"message": "Customer deleted successfully"}