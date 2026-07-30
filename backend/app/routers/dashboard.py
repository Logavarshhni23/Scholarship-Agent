from fastapi import APIRouter, Depends
from typing import Dict, Any
from app.middleware.auth import get_current_user
from app.services.scholarship_service import scholarship_service, is_profile_complete
from app.services.readiness_service import readiness_service
from app.database.connection import db_manager
from datetime import datetime

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard Summary"])

@router.get("")
async def get_dashboard_summary(current_user: dict = Depends(get_current_user)) -> Dict[str, Any]:
    user_id = current_user.get("id", "demo-user")
    profiles_col = db_manager.get_collection("profiles")
    profile = await profiles_col.find_one({"user_id": user_id}) or {}

    # Get tracked applications count (always real, independent of profile)
    apps_col = db_manager.get_collection("applications")
    apps = await apps_col.find({"user_id": user_id}).to_list()

    profile_complete = is_profile_complete(profile)

    if not profile_complete:
        # Do NOT fabricate a name/CGPA/recommendations for a student who
        # hasn't filled in their profile yet - show an honest, empty state
        # instead of pretending they already have matches.
        return {
            "profile_complete": False,
            "student_name": profile.get("full_name") or current_user.get("full_name", "Student"),
            "cgpa": None,
            "degree_branch": None,
            "total_scholarships_found": 0,
            "eligible_scholarships_count": 0,
            "total_potential_grant": 0,
            "readiness_percentage": 0,
            "readiness_status": "Profile Incomplete",
            "applied_count": len(apps),
            "top_recommendations": [],
            "recent_activities": []
        }

    # Get recommendations
    recs = await scholarship_service.get_personalized_recommendations(profile, sort_by="Highest Match")
    readiness = await readiness_service.calculate_readiness(profile)

    # Calculate total eligible benefits
    total_benefits = sum(r["scholarship"]["amount"] for r in recs if r.get("eligible"))

    # Recent activities
    activities = [
        {"id": "act-1", "action": "AI Match Evaluation Completed", "target": "National STEM Excellence Scholarship", "time": "10 mins ago", "type": "ai"},
        {"id": "act-2", "action": "Document Verification Passed", "target": "Community Certificate & Mark Sheets", "time": "1 hour ago", "type": "doc"},
        {"id": "act-3", "action": "Deadline Sync Warning", "target": "Hackathon & Innovation Grant closes in 26 days", "time": "3 hours ago", "type": "deadline"}
    ]

    return {
        "profile_complete": True,
        "student_name": profile.get("full_name", current_user.get("full_name", "Student")),
        "cgpa": profile.get("cgpa", 0),
        "degree_branch": f"{profile.get('degree', '')} ({profile.get('branch', '')})",
        "total_scholarships_found": len(recs),
        "eligible_scholarships_count": len([r for r in recs if r.get("eligible")]),
        "total_potential_grant": total_benefits,
        "readiness_percentage": readiness["overall_score"],
        "readiness_status": readiness["status"],
        "applied_count": len(apps),
        "top_recommendations": recs[:6],
        "recent_activities": activities
    }
