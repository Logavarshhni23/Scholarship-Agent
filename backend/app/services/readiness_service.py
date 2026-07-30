from typing import Dict, Any, List
from app.database.connection import db_manager

ALL_STANDARD_DOCUMENTS = [
    "Income Certificate",
    "Community Certificate",
    "Mark Sheets",
    "Bonafide Certificate",
    "Bank Passbook",
    "Passport Photo",
    "Student ID"
]

class ReadinessService:
    async def calculate_readiness(self, student_profile: Dict[str, Any]) -> Dict[str, Any]:
        uploaded_docs = set(student_profile.get("current_documents", []))
        verified_docs = []
        missing_docs = []

        for doc in ALL_STANDARD_DOCUMENTS:
            if doc in uploaded_docs or any(doc.lower() in u.lower() for u in uploaded_docs):
                verified_docs.append(doc)
            else:
                missing_docs.append(doc)

        # Profile fields check
        profile_fields = [
            "full_name", "college", "degree", "branch", "cgpa",
            "annual_family_income", "community", "gender", "state", "skills"
        ]
        missing_profile = [f for f in profile_fields if not student_profile.get(f)]

        # Score calculation: 70% weight on documents, 30% weight on profile completeness
        doc_score = (len(verified_docs) / len(ALL_STANDARD_DOCUMENTS)) * 70
        prof_score = ((len(profile_fields) - len(missing_profile)) / len(profile_fields)) * 30
        overall_score = int(round(doc_score + prof_score))

        if overall_score >= 85:
            status = "Scholarship Ready"
        elif overall_score >= 60:
            status = "Nearly Ready"
        else:
            status = "Action Needed"

        recommendations = []
        if missing_docs:
            recommendations.append(f"Upload missing documents: {', '.join(missing_docs)}")
        if "annual_family_income" in missing_profile:
            recommendations.append("Update annual family income to enable income-based eligibility filters")
        if overall_score >= 85:
            recommendations.append("Your application portfolio is 88%+ ready! You can safely apply for high-value scholarships.")

        return {
            "overall_score": overall_score,
            "status": status,
            "missing_documents": missing_docs,
            "missing_profile_fields": missing_profile,
            "verified_documents": verified_docs,
            "recommendations": recommendations
        }

readiness_service = ReadinessService()
