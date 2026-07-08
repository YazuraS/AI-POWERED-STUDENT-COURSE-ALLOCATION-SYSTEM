import uuid

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.allocation.engine import (
    AllocationCandidate,
    AllocationDecision,
    CourseSeatAvailability,
)
from app.models.allocation import Allocation, AllocationStatus
from app.models.application import Application
from app.models.seat_matrix import SeatMatrix
from app.models.student import Student, StudentCategory


class AllocationRepository:
    def __init__(self, db: Session):
        self.db = db

    def list_candidates(self) -> list[AllocationCandidate]:
        stmt = (
            select(Student, Application)
            .join(Application, Application.student_id == Student.id)
            .order_by(Student.marks.desc(), Student.application_date.asc(), Student.id.asc())
        )

        candidates: list[AllocationCandidate] = []
        for student, application in self.db.execute(stmt).all():
            candidates.append(
                AllocationCandidate(
                    student_id=student.id,
                    marks=student.marks,
                    category=student.category,
                    application_date=student.application_date,
                    priority_1_course_id=application.priority_1_course_id,
                    priority_2_course_id=application.priority_2_course_id,
                    priority_3_course_id=application.priority_3_course_id,
                )
            )
        return candidates

    def get_seat_availability(self) -> dict[uuid.UUID, CourseSeatAvailability]:
        stmt = select(SeatMatrix)
        availability: dict[uuid.UUID, CourseSeatAvailability] = {}

        for matrix in self.db.scalars(stmt).all():
            availability[matrix.course_id] = CourseSeatAvailability(
                course_id=matrix.course_id,
                general_seats=matrix.general_seats,
                obc_seats=matrix.obc_seats,
                sc_seats=matrix.sc_seats,
                st_seats=matrix.st_seats,
            )

        return availability

    def replace_allocations(
        self,
        decisions: list[AllocationDecision],
        remaining_seats: dict[uuid.UUID, CourseSeatAvailability],
    ) -> None:
        self.reset_allocations()
        self._save_allocations(decisions)
        self._save_remaining_seats(remaining_seats)

    def list_allocations(self) -> list[Allocation]:
        stmt = select(Allocation).order_by(Allocation.allocation_date.desc(), Allocation.id.asc())
        return list(self.db.scalars(stmt).all())

    def get_allocation(self, allocation_id: uuid.UUID) -> Allocation | None:
        return self.db.get(Allocation, allocation_id)

    def reset_allocations(self) -> int:
        allocations = list(self.db.scalars(select(Allocation)).all())
        student_categories = self._student_categories_for_allocations(allocations)
        seat_matrices = self._seat_matrices_by_course()

        for allocation in allocations:
            if allocation.status != AllocationStatus.ALLOCATED or allocation.allocated_course_id is None:
                continue

            category = student_categories.get(allocation.student_id)
            matrix = seat_matrices.get(allocation.allocated_course_id)
            if category is None or matrix is None:
                continue

            self._increment_reserved_seat(matrix, category)

        deleted_count = len(allocations)
        self.db.execute(delete(Allocation))
        self.db.flush()
        return deleted_count

    def _save_allocations(self, decisions: list[AllocationDecision]) -> None:
        for decision in decisions:
            self.db.add(
                Allocation(
                    student_id=decision.student_id,
                    allocated_course_id=decision.allocated_course_id,
                    allocated_preference=decision.allocated_preference,
                    status=decision.status,
                )
            )

    def _save_remaining_seats(self, remaining_seats: dict[uuid.UUID, CourseSeatAvailability]) -> None:
        seat_matrices = self._seat_matrices_by_course()
        for course_id, seats in remaining_seats.items():
            matrix = seat_matrices.get(course_id)
            if matrix is None:
                continue

            matrix.general_seats = seats.general_seats
            matrix.obc_seats = seats.obc_seats
            matrix.sc_seats = seats.sc_seats
            matrix.st_seats = seats.st_seats

    def _student_categories_for_allocations(self, allocations: list[Allocation]) -> dict[uuid.UUID, StudentCategory]:
        student_ids = {allocation.student_id for allocation in allocations}
        if not student_ids:
            return {}

        stmt = select(Student.id, Student.category).where(Student.id.in_(student_ids))
        return {student_id: category for student_id, category in self.db.execute(stmt).all()}

    def _seat_matrices_by_course(self) -> dict[uuid.UUID, SeatMatrix]:
        stmt = select(SeatMatrix)
        return {matrix.course_id: matrix for matrix in self.db.scalars(stmt).all()}

    @staticmethod
    def _increment_reserved_seat(matrix: SeatMatrix, category: StudentCategory) -> None:
        field_name = {
            StudentCategory.GENERAL: "general_seats",
            StudentCategory.OBC: "obc_seats",
            StudentCategory.SC: "sc_seats",
            StudentCategory.ST: "st_seats",
        }[category]
        setattr(matrix, field_name, getattr(matrix, field_name) + 1)

