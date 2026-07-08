import uuid

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.repositories.course_repository import CourseRepository
from app.repositories.seat_matrix_repository import SeatMatrixRepository
from app.schemas.seat_matrix import SeatMatrixCreate, SeatMatrixUpdate


class SeatMatrixService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = SeatMatrixRepository(db)
        self.course_repository = CourseRepository(db)

    def create(self, payload: SeatMatrixCreate):
        course = self._get_course_or_404(payload.course_id)
        if self.repository.get_by_course_id(payload.course_id) is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Seat matrix already exists for this course.",
            )

        self._validate_total_seats(
            course_total=course.total_seats,
            general=payload.general_seats,
            obc=payload.obc_seats,
            sc=payload.sc_seats,
            st=payload.st_seats,
        )

        try:
            matrix = self.repository.create(payload)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise

        return matrix

    def update(self, seat_matrix_id: uuid.UUID, payload: SeatMatrixUpdate):
        matrix = self._get_or_404(seat_matrix_id)
        course = self._get_course_or_404(matrix.course_id)

        general = payload.general_seats if payload.general_seats is not None else matrix.general_seats
        obc = payload.obc_seats if payload.obc_seats is not None else matrix.obc_seats
        sc = payload.sc_seats if payload.sc_seats is not None else matrix.sc_seats
        st = payload.st_seats if payload.st_seats is not None else matrix.st_seats
        self._validate_total_seats(course.total_seats, general, obc, sc, st)

        try:
            updated_matrix = self.repository.update(matrix, payload)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise

        return updated_matrix

    def delete(self, seat_matrix_id: uuid.UUID):
        matrix = self._get_or_404(seat_matrix_id)

        try:
            self.repository.delete(matrix)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise

        return {"message": "Seat matrix deleted successfully."}

    def get(self, seat_matrix_id: uuid.UUID):
        return self._get_or_404(seat_matrix_id)

    def list(self):
        rows = self.repository.list_with_courses()
        return [
            {
                "id": matrix.id,
                "course_id": matrix.course_id,
                "course_name": course.name,
                "course_total_seats": course.total_seats,
                "general_seats": matrix.general_seats,
                "obc_seats": matrix.obc_seats,
                "sc_seats": matrix.sc_seats,
                "st_seats": matrix.st_seats,
                "available_seats": matrix.general_seats + matrix.obc_seats + matrix.sc_seats + matrix.st_seats,
            }
            for matrix, course in rows
        ]

    def _get_or_404(self, seat_matrix_id: uuid.UUID):
        matrix = self.repository.get(seat_matrix_id)
        if matrix is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Seat matrix not found.",
            )
        return matrix

    def _get_course_or_404(self, course_id: uuid.UUID):
        course = self.course_repository.get(course_id)
        if course is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Course not found.",
            )
        return course

    @staticmethod
    def _validate_total_seats(course_total: int, general: int, obc: int, sc: int, st: int) -> None:
        seat_total = general + obc + sc + st
        if seat_total <= 0:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Seat matrix must contain at least one seat.",
            )

        if seat_total > course_total:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Reserved seats cannot exceed course total seats.",
            )
