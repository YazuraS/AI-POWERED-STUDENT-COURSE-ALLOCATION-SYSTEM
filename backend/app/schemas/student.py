import uuid
from datetime import date
from decimal import Decimal

from pydantic import Field

from app.models.student import StudentCategory
from app.schemas.common import ORMModel


class StudentBase(ORMModel):
    registration_number: str = Field(max_length=50)
    name: str = Field(max_length=150)
    marks: Decimal = Field(ge=0, le=100)
    category: StudentCategory
    application_date: date


class StudentCreate(StudentBase):
    user_id: uuid.UUID | None = None


class StudentUpdate(ORMModel):
    registration_number: str | None = Field(default=None, max_length=50)
    name: str | None = Field(default=None, max_length=150)
    marks: Decimal | None = Field(default=None, ge=0, le=100)
    category: StudentCategory | None = None
    application_date: date | None = None


class StudentResponse(StudentBase):
    id: uuid.UUID
    user_id: uuid.UUID | None = None


class StudentListResponse(ORMModel):
    items: list[StudentResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
