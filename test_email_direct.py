import sys
import os
sys.path.append(os.getcwd())

from app.utils.email import send_email
from app.config import settings

print(f"Using MAIL_SERVER: {settings.MAIL_SERVER}")
print(f"Using MAIL_PORT: {settings.MAIL_PORT}")
print(f"Using MAIL_USERNAME: {settings.MAIL_USERNAME}")

# Test email sending
# Replace with your own email to test
test_receiver = settings.MAIL_FROM 
result = send_email(test_receiver, "Test Subject", "Test Body")
print(result)
