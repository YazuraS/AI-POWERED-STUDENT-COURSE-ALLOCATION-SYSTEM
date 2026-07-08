import uuid

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, require_admin_or_officer
from app.schemas.common import MessageResponse
from app.schemas.course import CourseCreate, CourseListResponse, CourseResponse, CourseUpdate
from app.services.course_service import CourseService

router = APIRouter()


@router.post("/", response_model=CourseResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin_or_officer)])
def create_course(payload: CourseCreate, db: Session = Depends(get_db)):
    return CourseService(db).create(payload)


@router.get("/", response_model=CourseListResponse, dependencies=[Depends(require_admin_or_officer)])
def list_courses(
    search: str | None = None,
    is_active: bool | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
    db: Session = Depends(get_db),
):
    return CourseService(db).list(search=search, is_active=is_active, page=page, page_size=page_size)


@router.get("/{course_id}", response_model=CourseResponse, dependencies=[Depends(require_admin_or_officer)])
def get_course(course_id: uuid.UUID, db: Session = Depends(get_db)):
    return CourseService(db).get(course_id)


@router.put("/{course_id}", response_model=CourseResponse, dependencies=[Depends(require_admin_or_officer)])
def update_course(course_id: uuid.UUID, payload: CourseUpdate, db: Session = Depends(get_db)):
    return CourseService(db).update(course_id, payload)


@router.delete("/{course_id}", response_model=MessageResponse, dependencies=[Depends(require_admin_or_officer)])
def delete_course(course_id: uuid.UUID, db: Session = Depends(get_db)):
    return CourseService(db).delete(course_id)
