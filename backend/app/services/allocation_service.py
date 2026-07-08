import uuid

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.allocation.engine import AllocationEngine
from app.repositories.allocation_repository import AllocationRepository
from app.schemas.allocation import AllocationRunRequest


class AllocationService:
    def __init__(self, db: Session):
        self.db = db
        self.repository = AllocationRepository(db)
        self.engine = AllocationEngine()

    def run_allocation(self, payload: AllocationRunRequest):
        candidates = self.repository.list_candidates()
        seat_availability = self.repository.get_seat_availability()
        result = self.engine.run(candidates, seat_availability)

        if payload.dry_run:
            return {
                "message": "Dry-run allocation completed successfully.",
                "total_students_processed": result.total_students_processed,
                "total_allocated": result.total_allocated,
                "total_rejected": result.total_rejected,
            }

        try:
            self.repository.replace_allocations(result.decisions, result.remaining_seats)
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise

        return {
            "message": "Allocation completed successfully.",
            "total_students_processed": result.total_students_processed,
            "total_allocated": result.total_allocated,
            "total_rejected": result.total_rejected,
        }

    def view_allocation(self, allocation_id: uuid.UUID):
        allocation = self.repository.get_allocation(allocation_id)
        if allocation is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Allocation not found.",
            )
        return allocation

    def list_allocations(self):
        return self.repository.list_allocations()

    def reset_allocation(self):
        try:
            deleted_count = self.repository.reset_allocations()
            self.db.commit()
        except Exception:
            self.db.rollback()
            raise

        return {"message": f"Reset completed. Removed {deleted_count} allocation records."}
