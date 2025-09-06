import os
import smtplib
from email.mime.text import MIMEText


def _clean_gmail_password(value: str) -> str:
    # Remove spaces from app password if present
    return value.replace(" ", "")


def _ensure_str(val, fallback="") -> str:
    """
    Always return a safe string for email headers.
    """
    if val is None:
        return fallback
    return str(val)


def send_reset_email(to_email: str, code: str) -> None:
    gmail_user = os.getenv("GMAIL_USER")
    gmail_pass = os.getenv("GMAIL_APP_PASSWORD")
    if not gmail_user or not gmail_pass:
        # In dev, silently skip to avoid crashes, but log to console
        print("[mailer] Missing GMAIL_USER or GMAIL_APP_PASSWORD; skipping email send.")
        print(f"[mailer] Code for {to_email}: {code}")
        return

    gmail_pass = _clean_gmail_password(gmail_pass)

    smtp_server = os.getenv("SMTP_SERVER", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    from_name = os.getenv("EMAIL_FROM_NAME", "Modern Library")

    subject = _ensure_str("Your password reset code", "Reset code")
    body = (
        "Hello,\n\n"
        f"Your password reset code is: {_ensure_str(code)}\n"
        "This code expires in a few minutes.\n\n"
        "If you did not request this, you can ignore this email.\n\n"
        "— Modern Library"
    )

    # Use UTF-8 to avoid header/body encoding surprises
    msg = MIMEText(body, "plain", "utf-8")
    msg["Subject"] = subject                  # must be a string
    msg["From"] = f"{_ensure_str(from_name)} <{_ensure_str(gmail_user)}>"
    msg["To"] = _ensure_str(to_email)

    try:
        with smtplib.SMTP(smtp_server, smtp_port, timeout=15) as server:
            server.starttls()
            server.login(gmail_user, gmail_pass)
            server.sendmail(gmail_user, [to_email], msg.as_string())
            print(f"[mailer] Reset email sent successfully to {to_email}")
    except Exception as exc:
        # Don’t crash app flows; log the real reason so you can see it
        print(f"[mailer] SMTP send failed: {exc!r}")
        print(f"[mailer] Code for {to_email}: {code}")
