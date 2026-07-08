from datetime import UTC, datetime, timedelta
from typing import Any
import uuid

from fastapi import HTTPException, status
from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import settings

pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, password_hash: str) -> bool:
    return pwd_context.verify(plain_password, password_hash)


def create_access_token(subject: uuid.UUID | str, role: str) -> str:
    expires_at = datetime.now(UTC) + timedelta(minutes=settings.access_token_expire_minutes)
    return _create_token(subject=subject, expires_at=expires_at, token_type="access", extra_claims={"role": role})


def create_refresh_token(subject: uuid.UUID | str, role: str) -> str:
    expires_at = datetime.now(UTC) + timedelta(days=settings.refresh_token_expire_days)
    return _create_token(subject=subject, expires_at=expires_at, token_type="refresh", extra_claims={"role": role})


def decode_access_token(token: str) -> dict[str, Any]:
    payload = _decode_token(token)
    if payload.get("type") != "access":
        raise credentials_exception("Invalid access token.")
    return payload


def decode_refresh_token(token: str) -> dict[str, Any]:
    payload = _decode_token(token)
    if payload.get("type") != "refresh":
        raise credentials_exception("Invalid refresh token.")
    return payload


def credentials_exception(detail: str = "Could not validate credentials.") -> HTTPException:
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


def _create_token(
    subject: uuid.UUID | str,
    expires_at: datetime,
    token_type: str,
    extra_claims: dict[str, Any],
) -> str:
    now = datetime.now(UTC)
    payload: dict[str, Any] = {
        "sub": str(subject),
        "type": token_type,
        "iat": int(now.timestamp()),
        "exp": expires_at,
        **extra_claims,
    }
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def _decode_token(token: str) -> dict[str, Any]:
    try:
        payload = jwt.decode(token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm])
        if not payload.get("sub"):
            raise credentials_exception()
        return payload
    except JWTError as exc:
        raise credentials_exception() from exc
