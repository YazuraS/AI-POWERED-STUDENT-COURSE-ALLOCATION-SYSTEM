import uuid

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.student import StudentCategory
from app.repositories.student_repository import StudentRepository
from app.schemas.student import StudentCreate, StudentUpdate


class StudentService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = StudentRepository(db)

    def create(self, payload: StudentCreate):
        existing_student = self.repository.get_by_registration_number(payload.registration_number)
        if existing_student is not None:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A student with this registration number already exists.",
            )

        try:
            student = self.repository.create(payload)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise

        return student

    def update(self, student_id: uuid.UUID, payload: StudentUpdate):
        student = self._get_or_404(student_id)

        if payload.registration_number:
            existing_student = self.repository.get_by_registration_number(payload.registration_number)
            if existing_student is not None and existing_student.id != student_id:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="A student with this registration number already exists.",
                )

        try:
            updated_student = self.repository.update(student, payload)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise

        return updated_student

    def delete(self, student_id: uuid.UUID):
        student = self._get_or_404(student_id)

        try:
            self.repository.delete(student)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise

        return {"message": "Student deleted successfully."}

    def get(self, student_id: uuid.UUID):
        return self._get_or_404(student_id)

    def list(
        self,
        search: str | None = None,
        category: StudentCategory | None = None,
        page: int = 1,
        page_size: int = 10,
    ):
        items, total, total_pages = self.repository.list(search, category, page, page_size)
        return {
            "items": items,
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages,
        }

    def _get_or_404(self, student_id: uuid.UUID):
        student = self.repository.get(student_id)
        if student is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Student not found.",
            )
        return student
