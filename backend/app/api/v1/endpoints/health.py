from fastapi import APIRouter, Depends

from app.core.dependencies import require_admin
from app.services.health_service import HealthService

router = APIRouter(dependencies=[Depends(require_admin)])


@router.get("/supabase")
async def supabase_health():
    return await HealthService().check_supabase()
