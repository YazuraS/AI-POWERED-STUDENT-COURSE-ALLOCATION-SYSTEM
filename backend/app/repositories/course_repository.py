import uuid
from math import ceil

from sqlalchemy import Select, func, or_, select
from sqlalchemy.orm import Session

from app.models.course import Course
from app.models.seat_matrix import SeatMatrix
from app.schemas.course import CourseCreate, CourseUpdate


class CourseRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, payload: CourseCreate) -> Course:
        course = Course(**payload.model_dump())
        self.db.add(course)
        self.db.flush()
        self.db.refresh(course)
        return course

    def update(self, course: Course, payload: CourseUpdate) -> Course:
        for field, value in payload.model_dump(exclude_unset=True).items():
            setattr(course, field, value)

        self.db.flush()
        self.db.refresh(course)
        return course

    def delete(self, course: Course) -> None:
        self.db.delete(course)
        self.db.flush()

    def get(self, course_id: uuid.UUID) -> Course | None:
        return self.db.get(Course, course_id)

    def get_by_name(self, name: str) -> Course | None:
        stmt = select(Course).where(func.lower(Course.name) == name.lower())
        return self.db.scalar(stmt)

    def list(
        self,
        search: str | None,
        is_active: bool | None,
        page: int,
        page_size: int,
    ) -> tuple[list[tuple[Course, SeatMatrix | None]], int, int]:
        stmt = select(Course, SeatMatrix).outerjoin(SeatMatrix, SeatMatrix.course_id == Course.id)
        stmt = self._apply_filters(stmt, search, is_active)

        count_stmt = select(func.count()).select_from(stmt.subquery())
        total = self.db.scalar(count_stmt) or 0
        total_pages = max(1, ceil(total / page_size))

        rows_stmt = stmt.order_by(Course.name.asc()).offset((page - 1) * page_size).limit(page_size)
        return list(self.db.execute(rows_stmt).all()), total, total_pages

    @staticmethod
    def _apply_filters(
        stmt: Select[tuple[Course, SeatMatrix | None]],
        search: str | None,
        is_active: bool | None,
    ) -> Select[tuple[Course, SeatMatrix | None]]:
        if search:
            pattern = f"%{search.strip()}%"
            stmt = stmt.where(or_(Course.name.ilike(pattern)))

        if is_active is not None:
            stmt = stmt.where(Course.is_active == is_active)

        return stmt
