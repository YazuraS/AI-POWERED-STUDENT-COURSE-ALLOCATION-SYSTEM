import uuid
from dataclasses import dataclass
from datetime import date
from decimal import Decimal

from app.models.allocation import AllocationStatus
from app.models.student import StudentCategory


@dataclass(frozen=True)
class AllocationCandidate:
    student_id: uuid.UUID
    marks: Decimal
    category: StudentCategory
    application_date: date
    priority_1_course_id: uuid.UUID
    priority_2_course_id: uuid.UUID | None
    priority_3_course_id: uuid.UUID | None

    @property
    def preferences(self) -> tuple[tuple[int, uuid.UUID], ...]:
        selected = [
            (1, self.priority_1_course_id),
            (2, self.priority_2_course_id),
            (3, self.priority_3_course_id),
        ]
        return tuple((rank, course_id) for rank, course_id in selected if course_id is not None)


@dataclass
class CourseSeatAvailability:
    course_id: uuid.UUID
    general_seats: int
    obc_seats: int
    sc_seats: int
    st_seats: int

    def available_for(self, category: StudentCategory) -> int:
        return getattr(self, self._field_name(category))

    def allocate_for(self, category: StudentCategory) -> bool:
        field_name = self._field_name(category)
        available = getattr(self, field_name)
        if available <= 0:
            return False

        setattr(self, field_name, available - 1)
        return True

    @staticmethod
    def _field_name(category: StudentCategory) -> str:
        return {
            StudentCategory.GENERAL: "general_seats",
            StudentCategory.OBC: "obc_seats",
            StudentCategory.SC: "sc_seats",
            StudentCategory.ST: "st_seats",
        }[category]


@dataclass(frozen=True)
class AllocationDecision:
    student_id: uuid.UUID
    allocated_course_id: uuid.UUID | None
    allocated_preference: int | None
    status: AllocationStatus


@dataclass(frozen=True)
class AllocationEngineResult:
    decisions: list[AllocationDecision]
    remaining_seats: dict[uuid.UUID, CourseSeatAvailability]

    @property
    def total_students_processed(self) -> int:
        return len(self.decisions)

    @property
    def total_allocated(self) -> int:
        return sum(1 for decision in self.decisions if decision.status == AllocationStatus.ALLOCATED)

    @property
    def total_rejected(self) -> int:
        return sum(1 for decision in self.decisions if decision.status == AllocationStatus.REJECTED)


class AllocationEngine:
    """Deterministic merit and reservation based course allocation."""

    def run(
        self,
        candidates: list[AllocationCandidate],
        seat_availability: dict[uuid.UUID, CourseSeatAvailability],
    ) -> AllocationEngineResult:
        ordered_candidates = sorted(
            candidates,
            key=lambda candidate: (-candidate.marks, candidate.application_date, str(candidate.student_id)),
        )

        decisions: list[AllocationDecision] = []
        for candidate in ordered_candidates:
            decisions.append(self._allocate_candidate(candidate, seat_availability))

        return AllocationEngineResult(decisions=decisions, remaining_seats=seat_availability)

    def _allocate_candidate(
        self,
        candidate: AllocationCandidate,
        seat_availability: dict[uuid.UUID, CourseSeatAvailability],
    ) -> AllocationDecision:
        for preference_rank, course_id in candidate.preferences:
            course_seats = seat_availability.get(course_id)
            if course_seats is None:
                continue

            if course_seats.allocate_for(candidate.category):
                return AllocationDecision(
                    student_id=candidate.student_id,
                    allocated_course_id=course_id,
                    allocated_preference=preference_rank,
                    status=AllocationStatus.ALLOCATED,
                )

        return AllocationDecision(
            student_id=candidate.student_id,
            allocated_course_id=None,
            allocated_preference=None,
            status=AllocationStatus.REJECTED,
        )

