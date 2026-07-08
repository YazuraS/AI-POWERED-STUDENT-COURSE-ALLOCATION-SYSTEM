import uuid
from math import ceil

from sqlalchemy import Select, func, or_, select
from sqlalchemy.orm import Session

from app.models.student import Student, StudentCategory
from app.schemas.student import StudentCreate, StudentUpdate


class StudentRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, payload: StudentCreate) -> Student:
        student = Student(**payload.model_dump())
        self.db.add(student)
        self.db.flush()
        self.db.refresh(student)
        return student

    def update(self, student: Student, payload: StudentUpdate) -> Student:
        for field, value in payload.model_dump(exclude_unset=True).items():
            setattr(student, field, value)

        self.db.flush()
        self.db.refresh(student)
        return student

    def delete(self, student: Student) -> None:
        self.db.delete(student)
        self.db.flush()

    def get(self, student_id: uuid.UUID) -> Student | None:
        return self.db.get(Student, student_id)

    def get_by_registration_number(self, registration_number: str) -> Student | None:
        stmt = select(Student).where(Student.registration_number == registration_number)
        return self.db.scalar(stmt)

    def list(
        self,
        search: str | None,
        category: StudentCategory | None,
        page: int,
        page_size: int,
    ) -> tuple[list[Student], int, int]:
        stmt = select(Student)
        stmt = self._apply_filters(stmt, search, category)

        count_stmt = select(func.count()).select_from(stmt.subquery())
        total = self.db.scalar(count_stmt) or 0
        total_pages = max(1, ceil(total / page_size))

        rows_stmt = (
            stmt.order_by(Student.marks.desc(), Student.application_date.asc(), Student.name.asc())
            .offset((page - 1) * page_size)
            .limit(page_size)
        )
        return list(self.db.scalars(rows_stmt).all()), total, total_pages

    @staticmethod
    def _apply_filters(
        stmt: Select[tuple[Student]],
        search: str | None,
        category: StudentCategory | None,
    ) -> Select[tuple[Student]]:
        if search:
            pattern = f"%{search.strip()}%"
            stmt = stmt.where(
                or_(
                    Student.name.ilike(pattern),
                    Student.registration_number.ilike(pattern),
                )
            )

        if category:
            stmt = stmt.where(Student.category == category)

        return stmt
