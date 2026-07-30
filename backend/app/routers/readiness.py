from fastapi import APIRouter, Depends
from app.models.schemas import ReadinessScore
from app.middleware.auth import get_current_user
from app.services.readiness_service import readiness_service
from app.database.connection import db_manager

router = APIRouter(prefix="/api/readiness", tags=["Application Readiness"])

@router.get("", response_model=ReadinessScore)
async def get_readiness_score(current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("id", "demo-user")
    profiles_col = db_manager.get_collection("profiles")
    profile = await profiles_col.find_one({"user_id": user_id}) or {}
    res = await readiness_service.calculate_readiness(profile)
    return ReadinessScore(**res)
