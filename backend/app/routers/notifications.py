from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.models.schemas import Notification
from app.middleware.auth import get_current_user
from app.database.connection import db_manager
from datetime import datetime

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])

INITIAL_NOTIFICATIONS = [
    {
        "id": "notif-001",
        "user_id": "demo-user",
        "title": "New High-Match Scholarship Found!",
        "message": "AI Matched 'National STEM Excellence Scholarship' (95% Match). Deadline: Aug 31, 2026.",
        "type": "New Scholarship",
        "is_read": False,
        "created_at": "2026-07-29T08:30:00"
    },
    {
        "id": "notif-002",
        "user_id": "demo-user",
        "title": "Missing Document Alert",
        "message": "Income Certificate is required for 2 eligible scholarships. Upload now to increase Readiness Score to 95%.",
        "type": "Document Missing",
        "is_read": False,
        "created_at": "2026-07-28T14:15:00"
    },
    {
        "id": "notif-003",
        "user_id": "demo-user",
        "title": "Deadline Proximity Sync",
        "message": "Hackathon & Innovation Grant closes in less than 30 days. Don't miss out on Rs 200,000 award!",
        "type": "Deadline Reminder",
        "is_read": True,
        "created_at": "2026-07-27T10:00:00"
    }
]

@router.get("", response_model=List[Notification])
async def get_notifications(current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("id", "demo-user")
    col = db_manager.get_collection("notifications")
    notifs = await col.find({"user_id": user_id}).to_list()

    if not notifs:
        for n in INITIAL_NOTIFICATIONS:
            n_copy = {**n, "user_id": user_id}
            await col.insert_one(n_copy)
        notifs = await col.find({"user_id": user_id}).to_list()

    return [Notification(**n) for n in notifs]

@router.patch("/{notif_id}/read")
async def mark_notification_read(notif_id: str, current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("id", "demo-user")
    col = db_manager.get_collection("notifications")
    await col.update_one({"id": notif_id, "user_id": user_id}, {"$set": {"is_read": True}})
    return {"success": True}
