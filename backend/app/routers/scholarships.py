from fastapi import APIRouter, Depends, HTTPException, Query
from typing import List, Optional, Dict, Any
from app.models.schemas import Scholarship, EligibilityResult, ChatRequest, ChatResponse, Bookmark, Application, ApplicationUpdate
from app.middleware.auth import get_current_user
from app.services.scholarship_service import scholarship_service, is_profile_complete
from app.ai.gemini_service import gemini_ai
from app.database.connection import db_manager
from datetime import datetime

router = APIRouter(prefix="/api/scholarships", tags=["Scholarships"])

@router.get("", response_model=List[Scholarship])
async def list_scholarships(
    category: Optional[str] = None,
    country: Optional[str] = None,
    state: Optional[str] = None,
    gender: Optional[str] = None,
    degree: Optional[str] = None,
    min_cgpa: Optional[float] = None,
    max_income: Optional[float] = None,
    search: Optional[str] = None
):
    scholarships = await scholarship_service.get_all_scholarships(category=category, search_query=search)

    # Filter in memory for robust query matching
    filtered = []
    for s in scholarships:
        if country and country != "All" and s.get("country") != country:
            continue
        if state and state != "All States" and s.get("state") not in [state, "All States"]:
            continue
        if gender and gender != "All" and s.get("gender_req") not in [gender, "All"]:
            continue
        if degree and degree != "All" and "All" not in s.get("degree_req", []) and degree not in s.get("degree_req", []):
            continue
        if min_cgpa is not None and s.get("min_cgpa", 0) > min_cgpa:
            continue
        if max_income is not None and s.get("income_limit", 9999999) < max_income:
            continue
        filtered.append(s)

    return filtered

@router.get("/search", response_model=List[Scholarship])
async def search_scholarships(q: str = Query(..., min_length=1)):
    return await scholarship_service.get_all_scholarships(search_query=q)

@router.get("/live-search")
async def live_web_search(q: str = Query(..., min_length=1)):
    from app.services.tavily_service import tavily_service
    return await tavily_service.search_live_scholarships(q)

@router.post("/recommend")
async def recommend_scholarships(
    sort_by: str = "Highest Match",
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.get("id", "demo-user")
    profiles_col = db_manager.get_collection("profiles")
    profile = await profiles_col.find_one({"user_id": user_id}) or {}

    if not is_profile_complete(profile):
        return []

    return await scholarship_service.get_personalized_recommendations(profile, sort_by=sort_by)

@router.post("/eligibility", response_model=EligibilityResult)
async def check_eligibility(
    scholarship_id: str,
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.get("id", "demo-user")
    profiles_col = db_manager.get_collection("profiles")
    profile = await profiles_col.find_one({"user_id": user_id}) or {}

    if not profile or not profile.get("full_name") or not profile.get("college") or not profile.get("degree"):
        return EligibilityResult(
            scholarship_id=scholarship_id,
            match_score=0,
            eligible=False,
            confidence=0,
            missing_documents=[],
            reasons=["Student profile details are incomplete. Complete your student profile to view detailed eligibility."],
            recommendation="Please navigate to Profile Settings and fill in your student details."
        )

    res = await scholarship_service.evaluate_eligibility(profile, scholarship_id)
    return EligibilityResult(scholarship_id=scholarship_id, **res)

@router.post("/compare")
async def compare_scholarships(scholarship_ids: List[str]):
    if not scholarship_ids or len(scholarship_ids) < 2:
        raise HTTPException(status_code=400, detail="Please select at least 2 scholarships to compare")
    return await scholarship_service.compare_scholarships(scholarship_ids)

@router.get("/bookmark")
async def get_bookmarks(current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("id", "demo-user")
    col = db_manager.get_collection("bookmarks")
    bookmarks = await col.find({"user_id": user_id}).to_list()

    sch_col = db_manager.get_collection("scholarships")
    res = []
    for b in bookmarks:
        sch = await sch_col.find_one({"id": b["scholarship_id"]})
        if sch:
            res.append({**b, "scholarship": sch})
    return res

@router.post("/bookmark")
async def toggle_bookmark(
    scholarship_id: str,
    tag: str = "Favorite",
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.get("id", "demo-user")
    col = db_manager.get_collection("bookmarks")

    existing = await col.find_one({"user_id": user_id, "scholarship_id": scholarship_id})
    if existing:
        await col.delete_one({"user_id": user_id, "scholarship_id": scholarship_id})
        return {"bookmarked": False, "message": "Removed from bookmarks"}
    else:
        new_bm = {
            "user_id": user_id,
            "scholarship_id": scholarship_id,
            "tag": tag,
            "created_at": datetime.now().isoformat()
        }
        await col.insert_one(new_bm)
        return {"bookmarked": True, "message": f"Saved under {tag}"}

@router.get("/applied", response_model=List[Application])
async def get_applied_scholarships(current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("id", "demo-user")
    col = db_manager.get_collection("applications")
    apps = await col.find({"user_id": user_id}).to_list()
    return [Application(**a) for a in apps]

@router.post("/applied", response_model=Application)
async def apply_scholarship(
    scholarship_id: str,
    notes: Optional[str] = "",
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.get("id", "demo-user")
    sch = await scholarship_service.get_scholarship_by_id(scholarship_id)
    if not sch:
        raise HTTPException(status_code=404, detail="Scholarship not found")

    col = db_manager.get_collection("applications")
    existing = await col.find_one({"user_id": user_id, "scholarship_id": scholarship_id})

    now_str = datetime.now().isoformat()
    if existing:
        return Application(**existing)

    app_id = f"app-{datetime.now().strftime('%Y%m%d%H%M%S')}"
    new_app = {
        "id": app_id,
        "user_id": user_id,
        "scholarship_id": scholarship_id,
        "scholarship_name": sch["scholarship_name"],
        "provider": sch["provider"],
        "amount": sch["amount"],
        "status": "Applied",
        "applied_date": now_str[:10],
        "deadline": sch["application_deadline"],
        "notes": notes,
        "status_history": [{"status": "Applied", "timestamp": now_str}]
    }
    await col.insert_one(new_app)

    # Log notification
    notif_col = db_manager.get_collection("notifications")
    await notif_col.insert_one({
        "id": f"notif-{now_str[:10]}",
        "user_id": user_id,
        "title": "Application Tracked",
        "message": f"Successfully marked application for '{sch['scholarship_name']}'. Status set to Applied.",
        "type": "Application Open",
        "is_read": False,
        "created_at": now_str
    })

    return Application(**new_app)

@router.put("/applied/{app_id}")
async def update_application_status(
    app_id: str,
    update_data: ApplicationUpdate,
    current_user: dict = Depends(get_current_user)
):
    col = db_manager.get_collection("applications")
    existing = await col.find_one({"id": app_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Application record not found")

    now_str = datetime.now().isoformat()
    history = existing.get("status_history", [])
    history.append({"status": update_data.status, "timestamp": now_str})

    update_fields = {
        "status": update_data.status,
        "status_history": history
    }
    if update_data.notes is not None:
        update_fields["notes"] = update_data.notes

    await col.update_one({"id": app_id}, {"$set": update_fields})
    updated = await col.find_one({"id": app_id})
    return Application(**updated)

@router.post("/chat", response_model=ChatResponse)
async def chat_with_advisor(
    req: ChatRequest,
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.get("id", "demo-user")
    profiles_col = db_manager.get_collection("profiles")
    profile = await profiles_col.find_one({"user_id": user_id}) or {}

    scholarships = await scholarship_service.get_all_scholarships()
    history_fmt = [{"role": m.role, "content": m.content} for m in req.history]

    res = await gemini_ai.generate_chat_response(
        req.message,
        profile,
        scholarships,
        history_fmt
    )
    return ChatResponse(**res)

@router.get("/{id}", response_model=Scholarship)
async def get_scholarship_detail(id: str):
    sch = await scholarship_service.get_scholarship_by_id(id)
    if not sch:
        raise HTTPException(status_code=404, detail="Scholarship not found")
    return Scholarship(**sch)
