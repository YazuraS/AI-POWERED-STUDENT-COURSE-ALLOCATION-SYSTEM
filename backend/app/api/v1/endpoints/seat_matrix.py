import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, require_admin
from app.schemas.common import MessageResponse
from app.schemas.seat_matrix import SeatMatrixCreate, SeatMatrixResponse, SeatMatrixUpdate, SeatMatrixWithCourseResponse
from app.services.seat_matrix_service import SeatMatrixService

router = APIRouter()


@router.post("/", response_model=SeatMatrixResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def create_seat_matrix(payload: SeatMatrixCreate, db: Session = Depends(get_db)):
    return SeatMatrixService(db).create(payload)


@router.get("/", response_model=list[SeatMatrixWithCourseResponse], dependencies=[Depends(require_admin)])
def list_seat_matrices(db: Session = Depends(get_db)):
    return SeatMatrixService(db).list()


@router.get("/{seat_matrix_id}", response_model=SeatMatrixResponse, dependencies=[Depends(require_admin)])
def get_seat_matrix(seat_matrix_id: uuid.UUID, db: Session = Depends(get_db)):
    return SeatMatrixService(db).get(seat_matrix_id)


@router.put("/{seat_matrix_id}", response_model=SeatMatrixResponse, dependencies=[Depends(require_admin)])
def update_seat_matrix(seat_matrix_id: uuid.UUID, payload: SeatMatrixUpdate, db: Session = Depends(get_db)):
    return SeatMatrixService(db).update(seat_matrix_id, payload)


@router.delete("/{seat_matrix_id}", response_model=MessageResponse, dependencies=[Depends(require_admin)])
def delete_seat_matrix(seat_matrix_id: uuid.UUID, db: Session = Depends(get_db)):
    return SeatMatrixService(db).delete(seat_matrix_id)
