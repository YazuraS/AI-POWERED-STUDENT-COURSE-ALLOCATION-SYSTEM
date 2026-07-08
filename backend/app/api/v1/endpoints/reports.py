from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, require_admin_or_officer
from app.schemas.report import (
    AllocationSummaryResponse,
    CategorySummaryResponse,
    CoursePopularityResponse,
    DailyApplicationsResponse,
    DashboardSummaryResponse,
    PreferenceDistributionResponse,
    RejectedStudentsResponse,
    SeatUtilizationResponse,
)
from app.services.report_service import ReportService

router = APIRouter(dependencies=[Depends(require_admin_or_officer)])


@router.get("/allocation-summary", response_model=AllocationSummaryResponse)
def allocation_summary(db: Session = Depends(get_db)):
    return ReportService(db).allocation_summary()


@router.get("/category-summary", response_model=CategorySummaryResponse)
def category_summary(db: Session = Depends(get_db)):
    return ReportService(db).category_summary()


@router.get("/preference-distribution", response_model=PreferenceDistributionResponse)
def preference_distribution(db: Session = Depends(get_db)):
    return ReportService(db).preference_distribution()


@router.get("/course-popularity", response_model=CoursePopularityResponse)
def course_popularity(db: Session = Depends(get_db)):
    return ReportService(db).course_popularity()


@router.get("/daily-applications", response_model=DailyApplicationsResponse)
def daily_applications(db: Session = Depends(get_db)):
    return ReportService(db).daily_applications()


@router.get("/dashboard", response_model=DashboardSummaryResponse)
def dashboard_summary(db: Session = Depends(get_db)):
    return ReportService(db).dashboard_summary()


@router.get("/rejected-students", response_model=RejectedStudentsResponse)
def rejected_students(db: Session = Depends(get_db)):
    return ReportService(db).rejected_students()


@router.get("/seat-utilization", response_model=SeatUtilizationResponse)
def seat_utilization(db: Session = Depends(get_db)):
    return ReportService(db).seat_utilization()
