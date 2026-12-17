"""Email delivery through SMTP. Nothing is sent unless SMTP_HOST is configured."""
from __future__ import annotations

import smtplib
from email.message import EmailMessage
from typing import Protocol

from app.core.config import settings
from app.core.exceptions import ProviderError


class EmailProvider(Protocol):
    def send(self, to: str, subject: str, body: str) -> None: ...


class SmtpEmailProvider:
    def send(self, to: str, subject: str, body: str) -> None:
        msg = EmailMessage()
        msg["From"], msg["To"], msg["Subject"] = settings.smtp_from, to, subject
        msg.set_content(body)
        try:
            with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as smtp:
                if settings.smtp_use_tls:
                    smtp.starttls()
                if settings.smtp_username:
                    smtp.login(settings.smtp_username, settings.smtp_password)
                smtp.send_message(msg)
        except (OSError, smtplib.SMTPException) as exc:
            raise ProviderError(f"Email delivery failed: {type(exc).__name__}", code="email_failed") from exc


_provider: EmailProvider | None = None


def get_email_provider() -> EmailProvider | None:
    """Returns None when email is not configured. Tests replace the provider with set_email_provider()."""
    if _provider is not None:
        return _provider
    return SmtpEmailProvider() if settings.smtp_configured else None


def set_email_provider(provider: EmailProvider | None) -> None:
    global _provider
    _provider = provider
