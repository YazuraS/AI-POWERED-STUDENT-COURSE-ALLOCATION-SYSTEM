import uuid
from datetime import date
from decimal import Decimal

from app.allocation.engine import AllocationCandidate, AllocationEngine, CourseSeatAvailability
from app.models.allocation import AllocationStatus
from app.models.student import StudentCategory


COURSE_AI = uuid.UUID("00000000-0000-0000-0000-000000000001")
COURSE_DS = uuid.UUID("00000000-0000-0000-0000-000000000002")
COURSE_CYBER = uuid.UUID("00000000-0000-0000-0000-000000000003")


def student(
    value: int,
    marks: str,
    category: StudentCategory,
    application_date: date,
    priority_1: uuid.UUID = COURSE_AI,
    priority_2: uuid.UUID | None = COURSE_DS,
    priority_3: uuid.UUID | None = COURSE_CYBER,
) -> AllocationCandidate:
    return AllocationCandidate(
        student_id=uuid.UUID(f"00000000-0000-0000-0000-{value:012d}"),
        marks=Decimal(marks),
        category=category,
        application_date=application_date,
        priority_1_course_id=priority_1,
        priority_2_course_id=priority_2,
        priority_3_course_id=priority_3,
    )


def seats(
    course_id: uuid.UUID,
    general: int = 0,
    obc: int = 0,
    sc: int = 0,
    st: int = 0,
) -> CourseSeatAvailability:
    return CourseSeatAvailability(
        course_id=course_id,
        general_seats=general,
        obc_seats=obc,
        sc_seats=sc,
        st_seats=st,
    )


def test_students_are_sorted_by_marks_descending_then_application_date_ascending():
    candidates = [
        student(1, "88.00", StudentCategory.GENERAL, date(2026, 7, 3)),
        student(2, "95.00", StudentCategory.GENERAL, date(2026, 7, 5)),
        student(3, "88.00", StudentCategory.GENERAL, date(2026, 7, 1)),
    ]
    availability = {COURSE_AI: seats(COURSE_AI, general=3)}

    result = AllocationEngine().run(candidates, availability)

    assert [decision.student_id for decision in result.decisions] == [
        candidates[1].student_id,
        candidates[2].student_id,
        candidates[0].student_id,
    ]


def test_allocates_priority_one_when_reserved_seat_is_available():
    candidate = student(1, "91.00", StudentCategory.OBC, date(2026, 7, 1))
    availability = {COURSE_AI: seats(COURSE_AI, obc=1)}

    result = AllocationEngine().run([candidate], availability)

    decision = result.decisions[0]
    assert decision.status == AllocationStatus.ALLOCATED
    assert decision.allocated_course_id == COURSE_AI
    assert decision.allocated_preference == 1
    assert result.remaining_seats[COURSE_AI].obc_seats == 0


def test_falls_back_to_priority_two_then_priority_three():
    first = student(1, "92.00", StudentCategory.SC, date(2026, 7, 1))
    second = student(2, "91.00", StudentCategory.SC, date(2026, 7, 1))
    availability = {
        COURSE_AI: seats(COURSE_AI, sc=1),
        COURSE_DS: seats(COURSE_DS, sc=0),
        COURSE_CYBER: seats(COURSE_CYBER, sc=1),
    }

    result = AllocationEngine().run([first, second], availability)

    assert result.decisions[0].allocated_course_id == COURSE_AI
    assert result.decisions[0].allocated_preference == 1
    assert result.decisions[1].allocated_course_id == COURSE_CYBER
    assert result.decisions[1].allocated_preference == 3


def test_reservation_is_honored_without_using_other_category_seats():
    candidate = student(1, "89.00", StudentCategory.ST, date(2026, 7, 1))
    availability = {
        COURSE_AI: seats(COURSE_AI, general=3, obc=2, sc=1, st=0),
        COURSE_DS: seats(COURSE_DS, general=1, st=0),
        COURSE_CYBER: seats(COURSE_CYBER, general=1, st=0),
    }

    result = AllocationEngine().run([candidate], availability)

    decision = result.decisions[0]
    assert decision.status == AllocationStatus.REJECTED
    assert decision.allocated_course_id is None
    assert decision.allocated_preference is None


def test_student_remains_unallocated_when_all_preferences_are_full():
    candidate = student(1, "84.00", StudentCategory.GENERAL, date(2026, 7, 1))
    availability = {
        COURSE_AI: seats(COURSE_AI, general=0),
        COURSE_DS: seats(COURSE_DS, general=0),
        COURSE_CYBER: seats(COURSE_CYBER, general=0),
    }

    result = AllocationEngine().run([candidate], availability)

    assert result.total_students_processed == 1
    assert result.total_allocated == 0
    assert result.total_rejected == 1
    assert result.decisions[0].status == AllocationStatus.REJECTED

