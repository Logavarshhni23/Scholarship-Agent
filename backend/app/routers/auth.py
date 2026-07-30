from fastapi import APIRouter, HTTPException, Depends, status
from app.models.schemas import UserRegister, UserLogin, Token, StudentProfile
from app.middleware.auth import get_password_hash, verify_password, create_access_token, get_current_user
from app.database.connection import db_manager
import uuid

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/register", response_model=Token)
async def register(user_data: UserRegister):
    users_col = db_manager.get_collection("users")
    existing = await users_col.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="User with this email already exists")

    user_id = f"user-{uuid.uuid4().hex[:8]}"
    hashed_pwd = get_password_hash(user_data.password)

    new_user = {
        "id": user_id,
        "email": user_data.email,
        "password": hashed_pwd,
        "full_name": user_data.full_name,
        "role": user_data.role
    }
    await users_col.insert_one(new_user)

    # Initialize student profile with ONLY the real data the user provided.
    # Everything else starts blank - it must NOT be pre-filled with sample/demo
    # data, otherwise the app will treat the profile as "complete" and start
    # suggesting scholarships / computing eligibility before the student has
    # actually entered their academic details.
    profiles_col = db_manager.get_collection("profiles")
    blank_profile = StudentProfile().model_dump()
    blank_profile.update({
        "user_id": user_id,
        "full_name": user_data.full_name,
        "email": user_data.email,
    })
    await profiles_col.insert_one(blank_profile)

    token = create_access_token({"sub": user_id, "email": user_data.email, "full_name": user_data.full_name})
    return Token(access_token=token, user_id=user_id, email=user_data.email, full_name=user_data.full_name)

@router.post("/login", response_model=Token)
async def login(credentials: UserLogin):
    users_col = db_manager.get_collection("users")
    user = await users_col.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": user["id"], "email": user["email"], "full_name": user["full_name"]})
    return Token(access_token=token, user_id=user["id"], email=user["email"], full_name=user["full_name"])

@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user
