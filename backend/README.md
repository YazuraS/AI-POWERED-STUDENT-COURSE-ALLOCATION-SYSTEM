# FastAPI Backend - Endpoint Structure

Phase 3 backend scaffold for the AI Powered Student Course Allocation System.

This project intentionally defines endpoint structure, request/response schemas,
service boundaries, database setup, and Alembic wiring only. Business logic is
left as service placeholders for the next phase.

## Run Locally

```bash
cd backend
python -m venv .venv
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## API Groups

- `/api/v1/auth`
- `/api/v1/students`
- `/api/v1/courses`
- `/api/v1/seat-matrix`
- `/api/v1/applications`
- `/api/v1/allocations`
- `/api/v1/reports`

