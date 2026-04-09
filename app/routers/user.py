# app/routers/user.py
# Routers define the API URLs (endpoints)
# Each function here is one API call

from fastapi import APIRouter, Depends, HTTPException
from app.database import get_db
from app.schemas.user import UserCreate, UserUpdate, UserResponse
from app.crud import user as user_crud
from typing import List

# APIRouter groups related endpoints together
# prefix means all URLs here start with /users
# tags groups them in the auto-generated docs at /docs
router = APIRouter(prefix="/users", tags=["Users"])


@router.post("/", response_model=UserResponse)
def create_user(user: UserCreate, conn=Depends(get_db)):
    """
    POST /users/
    Create a new user.
    
    Depends(get_db) means FastAPI will automatically call get_db()
    and pass the connection to this function as 'conn'
    """
    # Check if email already exists
    existing = user_crud.get_user_by_email(conn, user.email)
    if existing:
        # HTTPException sends an error response to the client
        # status_code=400 means "Bad Request"
        raise HTTPException(status_code=400, detail="Email already registered")

    return user_crud.create_user(conn, user)


@router.get("/", response_model=List[UserResponse])
def get_all_users(skip: int = 0, limit: int = 100, conn=Depends(get_db)):
    """GET /users/ — Get list of all users"""
    return user_crud.get_all_users(conn, skip, limit)


@router.get("/{user_id}", response_model=UserResponse)
def get_user(user_id: int, conn=Depends(get_db)):
    """GET /users/5 — Get one user by their ID"""
    user = user_crud.get_user_by_id(conn, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.put("/{user_id}", response_model=UserResponse)
def update_user(user_id: int, user: UserUpdate, conn=Depends(get_db)):
    """PUT /users/5 — Update a user"""
    updated = user_crud.update_user(conn, user_id, user)
    if not updated:
        raise HTTPException(status_code=404, detail="User not found")
    return updated


@router.delete("/{user_id}")
def delete_user(user_id: int, conn=Depends(get_db)):
    """DELETE /users/5 — Delete a user"""
    deleted = user_crud.delete_user(conn, user_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User deleted successfully"}