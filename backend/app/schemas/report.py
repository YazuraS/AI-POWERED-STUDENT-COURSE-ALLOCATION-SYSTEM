import uuid

from pydantic import BaseModel


class AllocationSummaryResponse(BaseModel):
    total_students: int
    total_allocated: int
    total_rejected: int
    allocation_success_rate: float
    rejection_rate: float


class CategorySummaryItem(BaseModel):
    category: str
    total_students: int
    total_allocated: int
    total_rejected: int


class CategorySummaryResponse(BaseModel):
    items: list[CategorySummaryItem]


class PreferenceDistributionItem(BaseModel):
    preference: int
    allocation_count: int


class PreferenceDistributionResponse(BaseModel):
    items: list[PreferenceDistributionItem]


class CoursePopularityItem(BaseModel):
    course_name: str
    allocation_count: int


class CoursePopularityResponse(BaseModel):
    items: list[CoursePopularityItem]


class DailyApplicationItem(BaseModel):
    application_date: str
    applications_count: int


class DailyApplicationsResponse(BaseModel):
    items: list[DailyApplicationItem]


class RejectedStudentItem(BaseModel):
    student_id: uuid.UUID
    registration_number: str
    name: str
    category: str
    marks: float


class RejectedStudentsResponse(BaseModel):
    items: list[RejectedStudentItem]


class SeatUtilizationItem(BaseModel):
    course_id: uuid.UUID
    course_name: str
    total_seats: int
    allocated_seats: int
    utilization_percentage: float


class SeatUtilizationResponse(BaseModel):
    items: list[SeatUtilizationItem]


class DashboardSummaryResponse(BaseModel):
    summary: AllocationSummaryResponse
    category_distribution: list[CategorySummaryItem]
    preference_distribution: list[PreferenceDistributionItem]
    course_popularity: list[CoursePopularityItem]
    top_courses: list[CoursePopularityItem]
    seat_utilization: list[SeatUtilizationItem]
    daily_applications: list[DailyApplicationItem]

