import uuid

from pydantic import model_validator

from app.schemas.common import ORMModel


class ApplicationBase(ORMModel):
    student_id: uuid.UUID
    priority_1_course_id: uuid.UUID
    priority_2_course_id: uuid.UUID | None = None
    priority_3_course_id: uuid.UUID | None = None

    @model_validator(mode="after")
    def validate_unique_priorities(self) -> "ApplicationBase":
        course_ids = [
            self.priority_1_course_id,
            self.priority_2_course_id,
            self.priority_3_course_id,
        ]
        selected = [course_id for course_id in course_ids if course_id is not None]
        if len(selected) != len(set(selected)):
            raise ValueError("Course priorities must be unique.")
        return self


class ApplicationCreate(ApplicationBase):
    pass


class ApplicationUpdate(ORMModel):
    priority_1_course_id: uuid.UUID
    priority_2_course_id: uuid.UUID | None = None
    priority_3_course_id: uuid.UUID | None = None


class ApplicationResponse(ApplicationBase):
    id: uuid.UUID

