from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr
from app.utils.email import send_email

router = APIRouter(prefix="/test-email", tags=["Email Test"])

class EmailRequest(BaseModel):
    to_email: EmailStr
    subject: str
    body: str

@router.post("/")
def send_test_email(request: EmailRequest):
    """
    Send a custom email to any receiver.
    Use this to verify your .env settings (MAIL_USERNAME/MAIL_PASSWORD).
    """
    result = send_email(request.to_email, request.subject, request.body)
    
    if "error" in result:
        raise HTTPException(status_code=500, detail=f"Failed to send email: {result['error']}")
    
    return result
