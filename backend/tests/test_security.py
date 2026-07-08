import uuid

import pytest
from fastapi import HTTPException

from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_access_token,
    hash_password,
    verify_password,
)
from app.models.user import UserRole


def test_password_hashing_verifies_plain_password():
    password_hash = hash_password("CorrectHorse123")

    assert password_hash != "CorrectHorse123"
    assert verify_password("CorrectHorse123", password_hash)
    assert not verify_password("WrongPassword123", password_hash)


def test_access_token_contains_subject_role_and_type():
    user_id = uuid.uuid4()
    token = create_access_token(user_id, UserRole.ADMIN.value)

    payload = decode_access_token(token)

    assert payload["sub"] == str(user_id)
    assert payload["role"] == UserRole.ADMIN.value
    assert payload["type"] == "access"


def test_refresh_token_is_rejected_by_access_token_decoder():
    token = create_refresh_token(uuid.uuid4(), UserRole.ADMISSION_OFFICER.value)

    with pytest.raises(HTTPException) as exc_info:
        decode_access_token(token)

    assert exc_info.value.status_code == 401
