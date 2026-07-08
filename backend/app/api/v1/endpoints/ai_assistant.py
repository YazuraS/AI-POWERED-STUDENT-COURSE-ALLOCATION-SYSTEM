from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, require_admin_or_officer
from app.schemas.ai_assistant import AIQueryRequest, AIQueryResponse
from app.services.ai_assistant_service import AIAssistantService

router = APIRouter()


@router.post("/query", response_model=AIQueryResponse, dependencies=[Depends(require_admin_or_officer)])
def query_ai(payload: AIQueryRequest, db: Session = Depends(get_db)):
    return AIAssistantService(db).answer(payload.question)
