import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user_id, get_db
from app.schemas.application import ApplicationCreate, ApplicationResponse, ApplicationUpdate
from app.services.application_service import ApplicationService

router = APIRouter()


@router.post("/preferences", response_model=ApplicationResponse, status_code=status.HTTP_201_CREATED, dependencies=[Depends(get_current_user_id)])
def submit_preferences(payload: ApplicationCreate, db: Session = Depends(get_db)):
    return ApplicationService(db).submit_preferences(payload)


@router.put("/{application_id}/preferences", response_model=ApplicationResponse, dependencies=[Depends(get_current_user_id)])
def update_preferences(application_id: uuid.UUID, payload: ApplicationUpdate, db: Session = Depends(get_db)):
    return ApplicationService(db).update_preferences(application_id, payload)

