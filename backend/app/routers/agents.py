from fastapi import APIRouter, Depends
from typing import List, Dict, Any
from app.middleware.auth import get_current_user
from app.services.inter_agent_service import inter_agent_service
from app.database.connection import db_manager

router = APIRouter(prefix="/api/agents", tags=["Inter-Agent REST Communication"])

@router.post("/document-verify")
async def verify_documents_agent(
    required_docs: List[str],
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.get("id", "demo-user")
    profiles_col = db_manager.get_collection("profiles")
    profile = await profiles_col.find_one({"user_id": user_id}) or {}
    return await inter_agent_service.document_agent_verify(profile, required_docs)

@router.get("/placement-recommend")
async def placement_agent(current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("id", "demo-user")
    profiles_col = db_manager.get_collection("profiles")
    profile = await profiles_col.find_one({"user_id": user_id}) or {}
    return await inter_agent_service.placement_agent_recommend(profile)

@router.get("/deadline-sync")
async def deadline_sync_agent():
    return await inter_agent_service.deadline_agent_sync()

@router.get("/hackathon-boost")
async def hackathon_finder_agent(current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("id", "demo-user")
    profiles_col = db_manager.get_collection("profiles")
    profile = await profiles_col.find_one({"user_id": user_id}) or {}
    return await inter_agent_service.hackathon_agent_boost(profile)

@router.get("/attendance-check")
async def attendance_agent(current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("id", "demo-user")
    profiles_col = db_manager.get_collection("profiles")
    profile = await profiles_col.find_one({"user_id": user_id}) or {}
    return await inter_agent_service.attendance_agent_check(profile)
