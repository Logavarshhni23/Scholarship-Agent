from fastapi import APIRouter, Depends, HTTPException
from typing import List, Dict, Any
from app.models.schemas import DocumentVerificationStatus, DocumentItem
from app.middleware.auth import get_current_user
from app.database.connection import db_manager
from datetime import datetime

router = APIRouter(prefix="/api/documents", tags=["Document Management Agent"])

ALL_REQUIRED_DOCS = [
    "Income Certificate",
    "Community Certificate",
    "Mark Sheets",
    "Bonafide Certificate",
    "Bank Passbook",
    "Passport Photo",
    "Student ID"
]

@router.get("", response_model=DocumentVerificationStatus)
async def get_document_status(current_user: dict = Depends(get_current_user)):
    user_id = current_user.get("id", "demo-user")
    profiles_col = db_manager.get_collection("profiles")
    profile = await profiles_col.find_one({"user_id": user_id}) or {}

    uploaded_set = set(profile.get("current_documents", []))
    doc_items = []

    for name in ALL_REQUIRED_DOCS:
        if name in uploaded_set or any(name.lower() in u.lower() for u in uploaded_set):
            doc_items.append(DocumentItem(name=name, status="Verified", last_updated="2026-07-25"))
        else:
            doc_items.append(DocumentItem(name=name, status="Missing", last_updated=None))

    verified_c = len([d for d in doc_items if d.status == "Verified"])
    missing_c = len(doc_items) - verified_c

    return DocumentVerificationStatus(
        user_id=user_id,
        documents=doc_items,
        verified_count=verified_c,
        missing_count=missing_c
    )

@router.post("/upload")
async def mock_upload_document(
    document_name: str,
    current_user: dict = Depends(get_current_user)
):
    user_id = current_user.get("id", "demo-user")
    profiles_col = db_manager.get_collection("profiles")
    profile = await profiles_col.find_one({"user_id": user_id}) or {}

    current_docs = profile.get("current_documents", [])
    if document_name not in current_docs:
        current_docs.append(document_name)
        await profiles_col.update_one({"user_id": user_id}, {"$set": {"current_documents": current_docs}}, upsert=True)

    return {"success": True, "message": f"Successfully verified & uploaded {document_name}", "documents": current_docs}
