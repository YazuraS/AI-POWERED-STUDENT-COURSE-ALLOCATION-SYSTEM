import uuid

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.course import Course
from app.models.seat_matrix import SeatMatrix
from app.schemas.seat_matrix import SeatMatrixCreate, SeatMatrixUpdate


class SeatMatrixRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, payload: SeatMatrixCreate) -> SeatMatrix:
        matrix = SeatMatrix(**payload.model_dump())
        self.db.add(matrix)
        self.db.flush()
        self.db.refresh(matrix)
        return matrix

    def update(self, matrix: SeatMatrix, payload: SeatMatrixUpdate) -> SeatMatrix:
        for field, value in payload.model_dump(exclude_unset=True).items():
            setattr(matrix, field, value)

        self.db.flush()
        self.db.refresh(matrix)
        return matrix

    def delete(self, matrix: SeatMatrix) -> None:
        self.db.delete(matrix)
        self.db.flush()

    def get(self, seat_matrix_id: uuid.UUID) -> SeatMatrix | None:
        return self.db.get(SeatMatrix, seat_matrix_id)

    def get_by_course_id(self, course_id: uuid.UUID) -> SeatMatrix | None:
        stmt = select(SeatMatrix).where(SeatMatrix.course_id == course_id)
        return self.db.scalar(stmt)

    def list_with_courses(self) -> list[tuple[SeatMatrix, Course]]:
        stmt = select(SeatMatrix, Course).join(Course, Course.id == SeatMatrix.course_id).order_by(Course.name.asc())
        return list(self.db.execute(stmt).all())
