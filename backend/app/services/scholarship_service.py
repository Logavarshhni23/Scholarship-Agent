import logging
from typing import List, Dict, Any, Optional
from app.database.connection import db_manager
from app.ai.gemini_service import gemini_ai

from datetime import datetime

logger = logging.getLogger("uvicorn")

def is_profile_complete(profile: Dict[str, Any]) -> bool:
    """
    Mirrors the frontend's hasStudentDetails() check. A profile is only
    considered complete once the student has actually entered their core
    academic details - an empty/default profile must NOT be treated as
    complete, otherwise eligibility and recommendations get computed
    against blank data.
    """
    if not profile:
        return False
    required_text_fields = ["full_name", "college", "degree", "branch"]
    if not all(str(profile.get(f, "")).strip() for f in required_text_fields):
        return False
    cgpa = profile.get("cgpa", 0) or 0
    percentage = profile.get("academic_percentage", 0) or 0
    return cgpa > 0 or percentage > 0


class ScholarshipService:
    async def get_all_scholarships(
        self,
        category: Optional[str] = None,
        search_query: Optional[str] = None,
        exclude_closed: bool = False
    ) -> List[Dict[str, Any]]:
        col = db_manager.get_collection("scholarships")
        query = {}
        if category and category != "All":
            query["category"] = category

        scholarships = await col.find(query).to_list()

        today_str = datetime.now().strftime("%Y-%m-%d")

        if exclude_closed:
            scholarships = [
                s for s in scholarships
                if s.get("application_deadline", "9999-12-31") >= today_str
            ]

        if search_query:
            q = search_query.lower()
            scholarships = [
                s for s in scholarships
                if q in s.get("scholarship_name", "").lower()
                or q in s.get("provider", "").lower()
                or q in s.get("tags", [])
                or any(q in t.lower() for t in s.get("tags", []))
            ]

        return scholarships

    async def get_scholarship_by_id(self, scholarship_id: str) -> Optional[Dict[str, Any]]:
        col = db_manager.get_collection("scholarships")
        return await col.find_one({"id": scholarship_id})

    async def evaluate_eligibility(self, student_profile: Dict[str, Any], scholarship_id: str) -> Dict[str, Any]:
        scholarship = await self.get_scholarship_by_id(scholarship_id)
        if not scholarship:
            raise Exception("Scholarship not found")
        return await gemini_ai.evaluate_eligibility(student_profile, scholarship)

    async def get_personalized_recommendations(
        self,
        student_profile: Dict[str, Any],
        sort_by: str = "Highest Match",  # Highest Match, Nearest Deadline, Highest Amount
        exclude_closed: bool = True
    ) -> List[Dict[str, Any]]:
        scholarships = await self.get_all_scholarships(exclude_closed=exclude_closed)
        recommendations = []

        for sch in scholarships:
            eval_res = gemini_ai._heuristic_eligibility_evaluator(student_profile, sch)

            # Calculate success probability based on match score and difficulty
            match_score = eval_res.get("match_score", 50)
            difficulty = sch.get("difficulty", "Medium")
            diff_modifier = 0.9 if difficulty == "High" else (1.1 if difficulty == "Easy" else 1.0)
            success_prob = min(99, max(10, int(match_score * diff_modifier)))

            recommendations.append({
                "scholarship": sch,
                "eligibility": eval_res,
                "match_score": match_score,
                "eligible": eval_res.get("eligible", False),
                "success_probability": success_prob,
                "difficulty": difficulty,
                "reasons": eval_res.get("reasons", []),
                "missing_documents": eval_res.get("missing_documents", []),
                "recommendation": eval_res.get("recommendation", "Apply Now")
            })

        # Sorting logic
        if sort_by == "Highest Match":
            recommendations.sort(key=lambda x: x["match_score"], reverse=True)
        elif sort_by == "Highest Amount":
            recommendations.sort(key=lambda x: x["scholarship"].get("amount", 0), reverse=True)
        elif sort_by == "Nearest Deadline":
            recommendations.sort(key=lambda x: x["scholarship"].get("application_deadline", "9999-99-99"))

        return recommendations

    async def compare_scholarships(self, scholarship_ids: List[str]) -> Dict[str, Any]:
        col = db_manager.get_collection("scholarships")
        scholarships = []
        for sid in scholarship_ids:
            s = await col.find_one({"id": sid})
            if s:
                scholarships.append(s)

        comparison_matrix = [
            {"feature": "Scholarship Name", **{s["id"]: s["scholarship_name"] for s in scholarships}},
            {"feature": "Provider", **{s["id"]: s["provider"] for s in scholarships}},
            {"feature": "Amount / Grant", **{s["id"]: f"Rs {s['amount']:,.0f}" for s in scholarships}},
            {"feature": "Min CGPA Required", **{s["id"]: str(s["min_cgpa"]) for s in scholarships}},
            {"feature": "Income Limit", **{s["id"]: f"Rs {s['income_limit']:,.0f}" for s in scholarships}},
            {"feature": "Application Deadline", **{s["id"]: s["application_deadline"] for s in scholarships}},
            {"feature": "Difficulty Level", **{s["id"]: s["difficulty"] for s in scholarships}},
            {"feature": "Required Documents", **{s["id"]: ", ".join(s["required_documents"]) for s in scholarships}},
            {"feature": "Renewal Criteria", **{s["id"]: s["renewal_rules"] for s in scholarships}}
        ]

        verdict = f"Comparing {len(scholarships)} scholarships. Review amount, CGPA criteria, and deadline proximity to select the best match."

        return {
            "scholarships": scholarships,
            "comparison_matrix": comparison_matrix,
            "ai_verdict": verdict
        }

scholarship_service = ScholarshipService()
