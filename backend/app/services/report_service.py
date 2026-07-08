from sqlalchemy import case, func
from sqlalchemy.orm import Session

from app.models.allocation import Allocation, AllocationStatus
from app.models.course import Course
from app.models.student import Student


class ReportService:
    def __init__(self, db: Session):
        self.db = db

    def allocation_summary(self) -> dict[str, float | int]:
        total_students = self.db.query(func.count(Student.id)).scalar() or 0
        total_allocated = (
            self.db.query(func.count(Allocation.id)).filter(Allocation.status == AllocationStatus.ALLOCATED).scalar() or 0
        )
        total_rejected = (
            self.db.query(func.count(Allocation.id)).filter(Allocation.status == AllocationStatus.REJECTED).scalar() or 0
        )
        success_rate = round((total_allocated / total_students) * 100, 2) if total_students else 0.0
        rejection_rate = round((total_rejected / total_students) * 100, 2) if total_students else 0.0

        return {
            "total_students": total_students,
            "total_allocated": total_allocated,
            "total_rejected": total_rejected,
            "allocation_success_rate": success_rate,
            "rejection_rate": rejection_rate,
        }

    def category_summary(self) -> dict[str, list[dict[str, int | str]]]:
        rows = (
            self.db.query(
                Student.category.label("category"),
                func.count(Student.id).label("total_students"),
                func.coalesce(
                    func.sum(case((Allocation.status == AllocationStatus.ALLOCATED, 1), else_=0)),
                    0,
                ).label("total_allocated"),
                func.coalesce(
                    func.sum(case((Allocation.status == AllocationStatus.REJECTED, 1), else_=0)),
                    0,
                ).label("total_rejected"),
            )
            .join(Allocation, Allocation.student_id == Student.id, isouter=True)
            .group_by(Student.category)
            .order_by(Student.category)
            .all()
        )
        return {
            "items": [
                {
                    "category": row.category.value if hasattr(row.category, "value") else str(row.category),
                    "total_students": int(row.total_students),
                    "total_allocated": int(row.total_allocated),
                    "total_rejected": int(row.total_rejected),
                }
                for row in rows
            ]
        }

    def preference_distribution(self) -> dict[str, list[dict[str, int]]]:
        rows = (
            self.db.query(
                Allocation.allocated_preference.label("preference"),
                func.count(Allocation.id).label("allocation_count"),
            )
            .filter(Allocation.allocated_preference.isnot(None))
            .group_by(Allocation.allocated_preference)
            .order_by(Allocation.allocated_preference)
            .all()
        )
        return {"items": [{"preference": int(row.preference), "allocation_count": int(row.allocation_count)} for row in rows]}

    def course_popularity(self) -> dict[str, list[dict[str, int | str]]]:
        rows = (
            self.db.query(
                Course.name.label("course_name"),
                func.count(Allocation.id).label("allocation_count"),
            )
            .join(Allocation, Allocation.allocated_course_id == Course.id, isouter=True)
            .group_by(Course.id, Course.name)
            .order_by(func.count(Allocation.id).desc(), Course.name)
            .all()
        )
        return {"items": [{"course_name": row.course_name, "allocation_count": int(row.allocation_count)} for row in rows]}

    def daily_applications(self) -> dict[str, list[dict[str, int | str]]]:
        rows = (
            self.db.query(
                Student.application_date.label("application_date"),
                func.count(Student.id).label("applications_count"),
            )
            .group_by(Student.application_date)
            .order_by(Student.application_date)
            .all()
        )
        return {
            "items": [
                {
                    "application_date": row.application_date.isoformat() if hasattr(row.application_date, "isoformat") else str(row.application_date),
                    "applications_count": int(row.applications_count),
                }
                for row in rows
            ]
        }

    def rejected_students(self) -> dict[str, list[dict[str, object]]]:
        rows = (
            self.db.query(
                Student.id.label("student_id"),
                Student.registration_number,
                Student.name,
                Student.category,
                Student.marks,
            )
            .join(Allocation, Allocation.student_id == Student.id)
            .filter(Allocation.status == AllocationStatus.REJECTED)
            .order_by(Student.name)
            .all()
        )
        return {
            "items": [
                {
                    "student_id": row.student_id,
                    "registration_number": row.registration_number,
                    "name": row.name,
                    "category": row.category.value if hasattr(row.category, "value") else str(row.category),
                    "marks": float(row.marks),
                }
                for row in rows
            ]
        }

    def seat_utilization(self) -> dict[str, list[dict[str, object]]]:
        rows = (
            self.db.query(
                Course.id.label("course_id"),
                Course.name.label("course_name"),
                Course.total_seats,
                func.coalesce(
                    func.sum(case((Allocation.status == AllocationStatus.ALLOCATED, 1), else_=0)),
                    0,
                ).label("allocated_seats"),
            )
            .join(Allocation, Allocation.allocated_course_id == Course.id, isouter=True)
            .group_by(Course.id, Course.name, Course.total_seats)
            .order_by(Course.name)
            .all()
        )
        return {
            "items": [
                {
                    "course_id": row.course_id,
                    "course_name": row.course_name,
                    "total_seats": int(row.total_seats),
                    "allocated_seats": int(row.allocated_seats),
                    "utilization_percentage": round((int(row.allocated_seats) / int(row.total_seats)) * 100, 2) if row.total_seats else 0.0,
                }
                for row in rows
            ]
        }

    def dashboard_summary(self) -> dict[str, object]:
        summary = self.allocation_summary()
        category_distribution = self.category_summary()["items"]
        preference_distribution = self.preference_distribution()["items"]
        course_popularity = self.course_popularity()["items"]
        seat_utilization = self.seat_utilization()["items"]
        daily_applications = self.daily_applications()["items"]

        return {
            "summary": summary,
            "category_distribution": category_distribution,
            "preference_distribution": preference_distribution,
            "course_popularity": course_popularity,
            "top_courses": course_popularity[:5],
            "seat_utilization": seat_utilization,
            "daily_applications": daily_applications,
        }

