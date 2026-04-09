from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from app.database import get_db
from app.crud import user as user_crud
from app.core.security import create_access_token
from pydantic import BaseModel

router = APIRouter(prefix="/auth", tags=["Authentication"])

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    user_id: int

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/login", response_model=Token)
def login(login_data: LoginRequest, conn=Depends(get_db)):
    user = user_crud.get_user_by_email(conn, login_data.email)
    if not user or not user_crud.verify_password(login_data.password, user['hashed_password']):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(
        data={"sub": user['email'], "role": user['role'], "id": user['id']}
    )
    return {
        "access_token": access_token, 
        "token_type": "bearer", 
        "role": user['role'],
        "user_id": user['id']
    }
