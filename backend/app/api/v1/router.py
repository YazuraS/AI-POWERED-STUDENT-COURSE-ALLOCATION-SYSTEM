from fastapi import APIRouter

from app.api.v1.endpoints import (
    ai_assistant,
    allocations,
    applications,
    auth,
    courses,
    health,
    reports,
    seat_matrix,
    students,
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(students.router, prefix="/students", tags=["Students"])
api_router.include_router(courses.router, prefix="/courses", tags=["Courses"])
api_router.include_router(seat_matrix.router, prefix="/seat-matrix", tags=["Seat Matrix"])
api_router.include_router(applications.router, prefix="/applications", tags=["Applications"])
api_router.include_router(allocations.router, prefix="/allocations", tags=["Allocations"])
api_router.include_router(reports.router, prefix="/reports", tags=["Reports"])
api_router.include_router(ai_assistant.router, prefix="/ai-assistant", tags=["AI Assistant"])
api_router.include_router(health.router, prefix="/health", tags=["Health"])
