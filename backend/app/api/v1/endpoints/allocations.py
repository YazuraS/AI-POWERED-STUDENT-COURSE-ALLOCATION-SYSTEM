import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, require_admin, require_admin_or_officer
from app.schemas.allocation import AllocationResponse, AllocationRunRequest, AllocationRunResponse
from app.schemas.common import MessageResponse
from app.services.allocation_service import AllocationService

router = APIRouter()


@router.post("/run", response_model=AllocationRunResponse, dependencies=[Depends(require_admin_or_officer)])
def run_allocation(payload: AllocationRunRequest, db: Session = Depends(get_db)):
    return AllocationService(db).run_allocation(payload)


@router.get("/", response_model=list[AllocationResponse], dependencies=[Depends(require_admin_or_officer)])
def list_allocations(db: Session = Depends(get_db)):
    return AllocationService(db).list_allocations()


@router.delete("/reset", response_model=MessageResponse, status_code=status.HTTP_200_OK, dependencies=[Depends(require_admin)])
def reset_allocation(db: Session = Depends(get_db)):
    return AllocationService(db).reset_allocation()


@router.get("/{allocation_id}", response_model=AllocationResponse, dependencies=[Depends(require_admin_or_officer)])
def view_allocation(allocation_id: uuid.UUID, db: Session = Depends(get_db)):
    return AllocationService(db).view_allocation(allocation_id)
