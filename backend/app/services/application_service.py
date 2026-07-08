import uuid

from sqlalchemy.orm import Session

from app.schemas.application import ApplicationCreate, ApplicationUpdate
from app.services.base import not_implemented


class ApplicationService:
    def __init__(self, db: Session):
        self.db = db

    def submit_preferences(self, payload: ApplicationCreate):
        not_implemented("Submit preferences")

    def update_preferences(self, application_id: uuid.UUID, payload: ApplicationUpdate):
        not_implemented("Update preferences")

