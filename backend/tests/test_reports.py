import uuid
from datetime import date

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.db.session import Base
from app.models.allocation import Allocation, AllocationStatus
from app.models.course import Course
from app.models.student import Student, StudentCategory
from app.services.report_service import ReportService


def test_report_service_returns_dashboard_metrics():
    engine = create_engine("sqlite:///:memory:")
    Base.metadata.create_all(engine)
    session = Session(engine)

    try:
        course = Course(id=uuid.uuid4(), name="AI", total_seats=10)
        session.add(course)
        students = [
            Student(
                id=uuid.uuid4(),
                registration_number="S1",
                name="Alice",
                marks=95.0,
                category=StudentCategory.GENERAL,
                application_date=date(2026, 7, 1),
            ),
            Student(
                id=uuid.uuid4(),
                registration_number="S2",
                name="Bob",
                marks=90.0,
                category=StudentCategory.OBC,
                application_date=date(2026, 7, 1),
            ),
            Student(
                id=uuid.uuid4(),
                registration_number="S3",
                name="Cara",
                marks=85.0,
                category=StudentCategory.SC,
                application_date=date(2026, 7, 1),
            ),
        ]
        session.add_all(students)
        session.flush()
        session.add_all(
            [
                Allocation(student_id=students[0].id, allocated_course_id=course.id, status=AllocationStatus.ALLOCATED, allocated_preference=1),
                Allocation(student_id=students[1].id, allocated_course_id=None, status=AllocationStatus.REJECTED, allocated_preference=None),
            ]
        )
        session.commit()

        report = ReportService(session).dashboard_summary()
        assert report["summary"]["total_students"] == 3
        assert report["summary"]["total_allocated"] == 1
        assert report["summary"]["total_rejected"] == 1
        assert report["summary"]["allocation_success_rate"] == 33.33
    finally:
        session.close()
