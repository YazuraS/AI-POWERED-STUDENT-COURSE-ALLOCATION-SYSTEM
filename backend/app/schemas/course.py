import uuid

from pydantic import Field

from app.schemas.common import ORMModel


class CourseBase(ORMModel):
    name: str = Field(max_length=150)
    total_seats: int = Field(gt=0)
    is_active: bool = True


class CourseCreate(CourseBase):
    pass


class CourseUpdate(ORMModel):
    name: str | None = Field(default=None, max_length=150)
    total_seats: int | None = Field(default=None, gt=0)
    is_active: bool | None = None


class CourseResponse(CourseBase):
    id: uuid.UUID


class CourseStatsResponse(CourseResponse):
    seat_matrix_id: uuid.UUID | None = None
    general_seats: int = 0
    obc_seats: int = 0
    sc_seats: int = 0
    st_seats: int = 0
    reserved_seats: int = 0
    available_seats: int = 0
    allocated_seats: int = 0
    utilization_percentage: float = 0


class CourseListResponse(ORMModel):
    items: list[CourseStatsResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
