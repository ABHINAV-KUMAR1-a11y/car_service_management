# app/utils/email.py
# Handles sending emails using Python's built-in smtplib
# No extra library needed - smtplib comes with Python!

import smtplib
from email.mime.text import MIMEText           # For plain text emails
from email.mime.multipart import MIMEMultipart # For emails with subject + body
from app.config import settings

def send_email(to_email: str, subject: str, body: str):
    """
    Send an email to the given address.
    
    to_email = recipient email address
    subject  = email subject line
    body     = email body text
    """

    # MIMEMultipart creates an email that can have subject + body
    message = MIMEMultipart()
    message["From"] = settings.MAIL_FROM
    message["To"] = to_email
    message["Subject"] = subject

    # Attach the body as plain text
    message.attach(MIMEText(body, "plain"))

    try:
        # Prevent hanging if outbound port is blocked
        timeout = 10
        password = settings.MAIL_PASSWORD.replace(" ", "")
        
        if settings.MAIL_PORT == 465:
            server = smtplib.SMTP_SSL(settings.MAIL_SERVER, settings.MAIL_PORT, timeout=timeout)
        else:
            server = smtplib.SMTP(settings.MAIL_SERVER, settings.MAIL_PORT, timeout=timeout)
            server.starttls()

        # Login to Gmail with your credentials
        server.login(settings.MAIL_USERNAME, password)

        # Send the email
        server.sendmail(settings.MAIL_FROM, to_email, message.as_string())

        # Close the connection
        server.quit()

        return {"message": f"Email sent to {to_email}"}

    except Exception as e:
        # If sending fails, return error info but don't crash the app
        print(f"Error in send_email: {e}")
        return {"error": str(e)}


def send_quote_email(to_email: str, customer_name: str, quote_id: int, amount: float, description: str):
    """Send quote details to customer"""
    subject = f"Your Service Quote #{quote_id} - Car Service Management"
    body = f"""
Dear {customer_name},

Your service quote is ready for review.

Quote ID: #{quote_id}
Estimated Amount: Rs. {amount}
Services: {description}

Please log in to approve or reject this quote.

Thank you,
Car Service Management Team
    """
    return send_email(to_email, subject, body)


def send_booking_confirmation_email(to_email: str, customer_name: str, booking_id: int, scheduled_at: str):
    """Send booking confirmation to customer"""
    subject = f"Booking Confirmed #{booking_id} - Car Service Management"
    body = f"""
Dear {customer_name},

Your service booking has been confirmed!

Booking ID: #{booking_id}
Scheduled At: {scheduled_at}

We will contact you if anything changes.

Thank you,
Car Service Management Team
    """
    return send_email(to_email, subject, body)