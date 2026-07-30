from datetime import datetime
from typing import Dict, Any, List
from app.database.connection import db_manager

class InterAgentService:
    async def document_agent_verify(self, student_profile: Dict[str, Any], required_docs: List[str]) -> Dict[str, Any]:
        """Document Management Agent REST Handler"""
        user_docs = set(student_profile.get("current_documents", []))
        verified = []
        missing = []

        for doc in required_docs:
            if doc in user_docs or any(doc.lower() in d.lower() for d in user_docs):
                verified.append({"document": doc, "status": "VERIFIED", "agent_signature": "DocumentAgent-v1.4"})
            else:
                missing.append({"document": doc, "status": "MISSING", "action_required": f"Please upload valid {doc}"})

        return {
            "agent": "Document Management Agent",
            "timestamp": datetime.now().isoformat(),
            "verification_status": "PASSED" if not missing else "PARTIAL",
            "verified_documents": verified,
            "missing_documents": missing,
            "ready_percentage": int((len(verified) / len(required_docs) * 100)) if required_docs else 100
        }

    async def placement_agent_recommend(self, student_profile: Dict[str, Any]) -> Dict[str, Any]:
        """Placement Agent REST Handler"""
        skills = student_profile.get("skills", [])
        internships = student_profile.get("internships", [])
        branch = student_profile.get("branch", "CSE")

        return {
            "agent": "Placement & Career Development Agent",
            "timestamp": datetime.now().isoformat(),
            "target_domain": branch,
            "recommended_career_certifications": [
                "AWS Certified Cloud Practitioner",
                "Google Professional ML Engineer",
                "Certified Information Systems Security Professional (CISSP)"
            ],
            "career_sponsorship_scholarships": [
                "Women in Tech Innovators Fellowship 2026",
                "Hackathon & Innovation Grant for AI Pioneers"
            ],
            "employability_score": 92
        }

    async def deadline_agent_sync(self) -> Dict[str, Any]:
        """Deadline Agent REST Handler"""
        col = db_manager.get_collection("scholarships")
        scholarships = await col.find().to_list()
        now = datetime.now()

        deadlines = []
        for s in scholarships:
            deadline_str = s.get("application_deadline", "2026-12-31")
            try:
                dt = datetime.strptime(deadline_str, "%Y-%m-%d")
                days_left = (dt - now).days
                if days_left < 0:
                    status = "EXPIRED"
                elif days_left <= 30:
                    status = "CLOSING_SOON"
                else:
                    status = "ACTIVE"
            except Exception:
                days_left = 30
                status = "ACTIVE"

            deadlines.append({
                "scholarship_id": s["id"],
                "scholarship_name": s["scholarship_name"],
                "official_link": s.get("official_link") or s.get("website", ""),
                "start_date": s.get("application_start_date"),
                "deadline": deadline_str,
                "days_remaining": days_left,
                "status": status
            })

        return {
            "agent": "Deadline Synchronization Agent",
            "synced_at": now.isoformat(),
            "total_tracked": len(deadlines),
            "deadlines": deadlines
        }

    async def hackathon_agent_boost(self, student_profile: Dict[str, Any]) -> Dict[str, Any]:
        """Hackathon Finder Agent REST Handler"""
        hackathons = student_profile.get("hackathon_participation", [])
        achievements = student_profile.get("achievements", [])
        has_hackathons = len(hackathons) > 0 or any("hackathon" in a.lower() for a in achievements)

        boost_percentage = 20 if len(hackathons) >= 2 else (15 if has_hackathons else 0)

        return {
            "agent": "Hackathon Finder & Innovation Agent",
            "timestamp": datetime.now().isoformat(),
            "student_hackathon_count": len(hackathons),
            "verified_hackathons": hackathons,
            "priority_boost": f"+{boost_percentage}% Match Score Boost on Innovation Grants",
            "recommended_innovation_scholarships": [
                "Hackathon & Innovation Grant for AI Pioneers",
                "Women in Tech Innovators Fellowship 2026"
            ]
        }

    async def attendance_agent_check(self, student_profile: Dict[str, Any]) -> Dict[str, Any]:
        """Attendance Agent REST Handler"""
        # Simulated attendance registry
        return {
            "agent": "University Attendance Tracking Agent",
            "timestamp": datetime.now().isoformat(),
            "student_id": "STU-2026-8842",
            "current_semester_attendance": 87.5, # percentage
            "renewal_attendance_threshold": 80.0,
            "status": "QUALIFIED_FOR_RENEWAL",
            "notes": "Attendance satisfies renewal criteria across all registered courses."
        }

inter_agent_service = InterAgentService()
