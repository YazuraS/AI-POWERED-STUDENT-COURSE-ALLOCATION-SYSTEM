import uuid

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, require_admin_or_officer
from app.models.student import StudentCategory
from app.schemas.common import MessageResponse
from app.schemas.student import StudentCreate, StudentListResponse, StudentResponse, StudentUpdate
from app.services.student_service import StudentService

router = APIRouter()


@router.post("/", response_model=StudentResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin_or_officer)])
def create_student(payload: StudentCreate, db: Session = Depends(get_db)):
    return StudentService(db).create(payload)


@router.put("/{student_id}", response_model=StudentResponse, dependencies=[Depends(require_admin_or_officer)])
def update_student(student_id: uuid.UUID, payload: StudentUpdate, db: Session = Depends(get_db)):
    return StudentService(db).update(student_id, payload)


@router.delete("/{student_id}", response_model=MessageResponse, dependencies=[Depends(require_admin_or_officer)])
def delete_student(student_id: uuid.UUID, db: Session = Depends(get_db)):
    return StudentService(db).delete(student_id)


@router.get("/{student_id}", response_model=StudentResponse, dependencies=[Depends(require_admin_or_officer)])
def get_student(student_id: uuid.UUID, db: Session = Depends(get_db)):
    return StudentService(db).get(student_id)


@router.get("/", response_model=StudentListResponse, dependencies=[Depends(require_admin_or_officer)])
def list_students(
    search: str | None = None,
    category: StudentCategory | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return StudentService(db).list(search=search, category=category, page=page, page_size=page_size)
