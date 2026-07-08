import enum
import uuid

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


class AllocationStatus(str, enum.Enum):
    ALLOCATED = "ALLOCATED"
    REJECTED = "REJECTED"


class Allocation(Base):
    __tablename__ = "allocations"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    student_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("students.id"), unique=True, index=True, nullable=False)
    allocated_course_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("courses.id"), nullable=True)
    allocated_preference: Mapped[int | None] = mapped_column(Integer, nullable=True)
    status: Mapped[AllocationStatus] = mapped_column(Enum(AllocationStatus, name="allocation_status"), nullable=False)
    allocation_date: Mapped[DateTime] = mapped_column(DateTime(timezone=True), server_default=func.now())

