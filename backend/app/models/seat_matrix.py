import uuid

from sqlalchemy import DateTime, ForeignKey, Integer, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.db.session import Base


class SeatMatrix(Base):
    __tablename__ = "seat_matrix"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    course_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("courses.id"), unique=True, index=True, nullable=False)
    general_seats: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    obc_seats: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    sc_seats: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    st_seats: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

