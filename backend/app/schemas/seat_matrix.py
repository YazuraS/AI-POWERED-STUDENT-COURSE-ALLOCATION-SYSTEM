import uuid

from pydantic import Field, model_validator

from app.schemas.common import ORMModel


class SeatMatrixBase(ORMModel):
    course_id: uuid.UUID
    general_seats: int = Field(ge=0)
    obc_seats: int = Field(ge=0)
    sc_seats: int = Field(ge=0)
    st_seats: int = Field(ge=0)

    @model_validator(mode="after")
    def validate_total_seats(self) -> "SeatMatrixBase":
        total = self.general_seats + self.obc_seats + self.sc_seats + self.st_seats
        if total <= 0:
            raise ValueError("Seat matrix must contain at least one seat.")
        return self


class SeatMatrixCreate(SeatMatrixBase):
    pass


class SeatMatrixUpdate(ORMModel):
    general_seats: int | None = Field(default=None, ge=0)
    obc_seats: int | None = Field(default=None, ge=0)
    sc_seats: int | None = Field(default=None, ge=0)
    st_seats: int | None = Field(default=None, ge=0)

    @model_validator(mode="after")
    def validate_any_seat_when_complete(self) -> "SeatMatrixUpdate":
        values = [self.general_seats, self.obc_seats, self.sc_seats, self.st_seats]
        if all(value is not None for value in values) and sum(value or 0 for value in values) <= 0:
            raise ValueError("Seat matrix must contain at least one seat.")
        return self


class SeatMatrixResponse(SeatMatrixBase):
    id: uuid.UUID


class SeatMatrixWithCourseResponse(SeatMatrixResponse):
    course_name: str
    course_total_seats: int
    available_seats: int
