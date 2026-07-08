from app.db.session import Base

# Import models here so Alembic can discover metadata in future migrations.
from app.models.allocation import Allocation  # noqa: F401
from app.models.application import Application  # noqa: F401
from app.models.audit_log import AuditLog  # noqa: F401
from app.models.course import Course  # noqa: F401
from app.models.seat_matrix import SeatMatrix  # noqa: F401
from app.models.student import Student  # noqa: F401
from app.models.user import User  # noqa: F401

