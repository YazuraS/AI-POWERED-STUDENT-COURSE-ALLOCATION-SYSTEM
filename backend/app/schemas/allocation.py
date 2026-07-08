import uuid
from datetime import datetime

from app.models.allocation import AllocationStatus
from app.schemas.common import ORMModel


class AllocationRunRequest(ORMModel):
    dry_run: bool = False


class AllocationResponse(ORMModel):
    id: uuid.UUID
    student_id: uuid.UUID
    allocated_course_id: uuid.UUID | None
    allocated_preference: int | None
    status: AllocationStatus
    allocation_date: datetime


class AllocationRunResponse(ORMModel):
    message: str
    total_students_processed: int = 0
    total_allocated: int = 0
    total_rejected: int = 0

