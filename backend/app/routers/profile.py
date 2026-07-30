from fastapi import APIRouter, Depends
from app.models.schemas import StudentProfile, ProfileUpdate
from app.middleware.auth import get_current_user
from app.database.connection import db_manager

router = APIRouter(prefix="/api/profile", tags=["Student Profile"])

@router.get("", response_model=StudentProfile)
async def get_profile(current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("id", "demo-user")
    profiles_col = db_manager.get_collection("profiles")
    profile = await profiles_col.find_one({"user_id": user_id})

    if not profile:
        # Return default student profile instance
        default_p = StudentProfile(
            user_id=user_id,
            full_name=current_user.get("full_name", ""),
            email=current_user.get("email")
        )
        return default_p

    return StudentProfile(**profile)

@router.put("/update", response_model=StudentProfile)
async def update_profile(
    update_data: ProfileUpdate,
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.get("id", "demo-user")
    profiles_col = db_manager.get_collection("profiles")

    existing = await profiles_col.find_one({"user_id": user_id})
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}

    if existing:
        await profiles_col.update_one({"user_id": user_id}, {"$set": update_dict}, upsert=True)
        updated = await profiles_col.find_one({"user_id": user_id})
    else:
        full_doc = {
            "user_id": user_id,
            **StudentProfile().model_dump(),
            "full_name": current_user.get("full_name", ""),
            "email": current_user.get("email"),
            **update_dict
        }
        await profiles_col.insert_one(full_doc)
        updated = full_doc

    return StudentProfile(**updated)
