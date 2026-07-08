import uuid

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories.course_repository import CourseRepository
from app.schemas.course import CourseCreate, CourseUpdate


class CourseService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = CourseRepository(db)

    def create(self, payload: CourseCreate):
        existing_course = self.repository.get_by_name(payload.name)
        if existing_course is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A course with this name already exists.",
            )

        try:
            course = self.repository.create(payload)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise

        return course

    def update(self, course_id: uuid.UUID, payload: CourseUpdate):
        course = self._get_or_404(course_id)

        if payload.name:
            existing_course = self.repository.get_by_name(payload.name)
            if existing_course is not None and existing_course.id != course_id:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="A course with this name already exists.",
                )

        try:
            updated_course = self.repository.update(course, payload)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise

        return updated_course

    def delete(self, course_id: uuid.UUID):
        course = self._get_or_404(course_id)

        try:
            self.repository.delete(course)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise

        return {"message": "Course deleted successfully."}

    def get(self, course_id: uuid.UUID):
        return self._get_or_404(course_id)

    def list(
        self,
        search: str | None = None,
        is_active: bool | None = None,
        page: int = 1,
        page_size: int = 10,
    ):
        rows, total, total_pages = self.repository.list(search, is_active, page, page_size)
        return {
            "items": [self._to_stats(course, matrix) for course, matrix in rows],
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages,
        }

    def _get_or_404(self, course_id: uuid.UUID):
        course = self.repository.get(course_id)
        if course is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Course not found.",
            )
        return course

    @staticmethod
    def _to_stats(course, matrix):
        general = matrix.general_seats if matrix else 0
        obc = matrix.obc_seats if matrix else 0
        sc = matrix.sc_seats if matrix else 0
        st = matrix.st_seats if matrix else 0
        available = general + obc + sc + st
        allocated = max(course.total_seats - available, 0)
        utilization = round((allocated / course.total_seats) * 100, 2) if course.total_seats else 0

        return {
            "id": course.id,
            "name": course.name,
            "total_seats": course.total_seats,
            "is_active": course.is_active,
            "seat_matrix_id": matrix.id if matrix else None,
            "general_seats": general,
            "obc_seats": obc,
            "sc_seats": sc,
            "st_seats": st,
            "reserved_seats": available,
            "available_seats": available,
            "allocated_seats": allocated,
            "utilization_percentage": utilization,
        }
