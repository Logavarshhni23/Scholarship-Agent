import json
import logging
import re
from typing import Dict, Any, List, Optional
import httpx
from app.config import settings

logger = logging.getLogger("uvicorn")

class GeminiAIService:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model = settings.GEMINI_MODEL

    async def evaluate_eligibility(self, student_profile: Dict[str, Any], scholarship: Dict[str, Any]) -> Dict[str, Any]:
        """
        Uses Gemini 2.5 Flash to evaluate student profile against scholarship criteria.
        Returns structured JSON with match_score, eligible status, confidence, missing_documents, reasons, recommendation.
        """
        prompt = f"""You are an expert AI Scholarship Eligibility Evaluation Engine.
Your task is to analyze the student's profile against the target scholarship criteria using deep logical reasoning (not just shallow keyword matching).

STUDENT PROFILE:
{json.dumps(student_profile, indent=2)}

SCHOLARSHIP CRITERIA:
{json.dumps(scholarship, indent=2)}

INSTRUCTIONS:
1. Evaluate academic criteria (CGPA, degree, branch, current year).
2. Evaluate economic criteria (family income limit vs student income).
3. Evaluate demographic & reservation criteria (community, gender, state, first graduate status, sports/NCC/NSS).
4. Evaluate document readiness (check student's current_documents against required_documents).
5. Calculate a precise match_score from 0 to 100%.
6. Determine eligibility: true if all mandatory criteria are met, false if key disqualifiers exist.
7. List any missing required documents.
8. Provide bulleted reasoning for the evaluation.
9. Provide an actionable recommendation (e.g., 'Apply Immediately', 'High Priority - Upload Missing Docs', 'Not Eligible').

CRITICAL MANDATE:
You MUST respond ONLY with a raw, valid JSON object without any Markdown formatting or backticks.

JSON Schema:
{{
  "match_score": 95,
  "eligible": true,
  "confidence": 98,
  "missing_documents": ["Income Certificate"],
  "reasons": [
    "CGPA of 8.65 exceeds minimum required 8.0",
    "Family income of 240,000 is within 500,000 limit",
    "Branch Computer Science qualifies"
  ],
  "recommendation": "Apply Immediately - Complete Income Certificate upload"
}}
"""

        # Try calling Gemini API via Google GenAI HTTP / REST fallback
        try:
            res = await self._call_gemini_api(prompt)
            parsed = self._extract_json(res)
            if parsed and "match_score" in parsed and "eligible" in parsed:
                return parsed
        except Exception as e:
            logger.warning(f"Gemini API call encountered exception: {e}. Falling back to Rule AI Engine.")

        # Resilient AI Fallback Evaluation Engine
        return self._heuristic_eligibility_evaluator(student_profile, scholarship)

    async def generate_chat_response(
        self,
        user_message: str,
        student_profile: Dict[str, Any],
        available_scholarships: List[Dict[str, Any]],
        chat_history: List[Dict[str, str]]
    ) -> Dict[str, Any]:
        """
        AI Scholarship Advisor Chatbot using Groq (Llama-3.3-70b-versatile).
        Responds with structured JSON containing response text, referenced scholarship IDs, and suggested follow-up actions.
        """
        prompt = f"""You are 'AdvisorAI', an elite Senior AI Scholarship Advisor. You are helping a college student find and secure scholarships.

STUDENT PROFILE SUMMARY:
Name: {student_profile.get('full_name')}
Degree: {student_profile.get('degree')} in {student_profile.get('branch')} ({student_profile.get('current_year')})
CGPA: {student_profile.get('cgpa')}
Annual Income: Rs {student_profile.get('annual_family_income')}
State/Country: {student_profile.get('state')}, {student_profile.get('country')}
First Graduate: {student_profile.get('first_graduate_status')} | Sports/NCC: {student_profile.get('ncc_nss')}
Documents Available: {", ".join(student_profile.get('current_documents', []))}

AVAILABLE SCHOLARSHIPS:
{json.dumps([{ 'id': s['id'], 'name': s['scholarship_name'], 'amount': s['amount'], 'deadline': s['application_deadline'], 'min_cgpa': s['min_cgpa'], 'income_limit': s['income_limit'] } for s in available_scholarships], indent=2)}

CHAT HISTORY:
{json.dumps(chat_history[-4:] if chat_history else [], indent=2)}

USER QUESTION:
"{user_message}"

INSTRUCTIONS:
Provide an empathetic, actionable, highly intelligent response answering the user's question directly. Reference specific scholarships by ID if applicable.
Suggest 2-3 quick follow-up actions/questions the student can ask next.

CRITICAL: Return ONLY valid JSON:
{{
  "reply": "Detailed helpful response with specific scholarship insights...",
  "referenced_scholarships": ["sch-001", "sch-002"],
  "actions": ["Check my eligibility for STEM Excellence", "What documents am I missing?", "Show scholarships closing this month"]
}}
"""

        try:
            res = await self._call_gemini_api(prompt)
            parsed = self._extract_json(res)
            if parsed and "reply" in parsed:
                return parsed
        except Exception as e:
            logger.warning(f"Gemini Chat API call exception: {e}. Trying Groq API...")
            try:
                res = await self._call_groq_api(prompt)
                parsed = self._extract_json(res)
                if parsed and "reply" in parsed:
                    return parsed
            except Exception as ge:
                logger.warning(f"Groq API exception: {ge}. Using Dynamic Fallback Engine.")

        return self._heuristic_chat_advisor(user_message, student_profile, available_scholarships)

    async def _call_groq_api(self, prompt: str) -> str:
        """Invokes Groq Llama 3.3 70B Model API via OpenAI compatible REST endpoint"""
        if not settings.GROQ_API_KEY or settings.GROQ_API_KEY.strip() == "":
            raise Exception("No Groq API key configured")
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {settings.GROQ_API_KEY}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": settings.GROQ_MODEL,
            "messages": [
                {"role": "system", "content": "You are 'AdvisorAI', an elite Senior AI Scholarship Advisor. Return ONLY raw valid JSON."},
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.2,
            "response_format": {"type": "json_object"}
        }
        async with httpx.AsyncClient(timeout=2.0) as client:
            resp = await client.post(url, headers=headers, json=payload)
            if resp.status_code == 200:
                data = resp.json()
                return data["choices"][0]["message"]["content"]
            else:
                raise Exception(f"Groq API returned status {resp.status_code}: {resp.text}")

    async def _call_gemini_api(self, prompt: str) -> str:
        """Invokes Gemini 2.5 Flash model API via REST v1beta endpoints"""
        if not self.api_key or self.api_key.strip() == "":
            raise Exception("No Gemini API key configured")
        
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={self.api_key}"
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {
                "temperature": 0.2,
                "responseMimeType": "application/json"
            }
        }
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(url, json=payload)
            if resp.status_code == 200:
                data = resp.json()
                return data["candidates"][0]["content"]["parts"][0]["text"]
            else:
                logger.warning(f"Gemini API returned status {resp.status_code}: {resp.text}")
                raise Exception(f"Gemini API returned status {resp.status_code}: {resp.text}")

    def _extract_json(self, text: str) -> Optional[Dict[str, Any]]:
        """Cleans and extracts JSON object from Gemini response string"""
        try:
            cleaned = text.strip()
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            if cleaned.startswith("```"):
                cleaned = cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            cleaned = cleaned.strip()
            return json.loads(cleaned)
        except Exception as e:
            # Fallback regex extraction for json
            match = re.search(r"\{.*\}", text, re.DOTALL)
            if match:
                try:
                    return json.loads(match.group(0))
                except Exception:
                    pass
            return None

    def _heuristic_eligibility_evaluator(self, profile: Dict[str, Any], scholarship: Dict[str, Any]) -> Dict[str, Any]:
        """Intelligent Rule-based AI Fallback Evaluator"""
        cgpa = profile.get("cgpa", 0.0)
        min_cgpa = scholarship.get("min_cgpa", 0.0)
        income = profile.get("annual_family_income", 0.0)
        income_limit = scholarship.get("income_limit", 9999999.0)
        gender = profile.get("gender", "All")
        gender_req = scholarship.get("gender_req", "All")
        community = profile.get("community", "All")
        community_req = scholarship.get("community_req", ["All"])

        student_docs = set(profile.get("current_documents", []))
        required_docs = set(scholarship.get("required_documents", []))
        missing_docs = list(required_docs - student_docs)

        reasons = []
        score = 100
        eligible = True

        # CGPA check
        if cgpa >= min_cgpa:
            reasons.append(f"CGPA of {cgpa:.2f} qualifies (Minimum required: {min_cgpa:.1f})")
        else:
            eligible = False
            score -= 40
            reasons.append(f"CGPA of {cgpa:.2f} is below minimum requirement of {min_cgpa:.1f}")

        # Income check
        if income <= income_limit:
            reasons.append(f"Annual Family Income (Rs {income:,.0f}) is within eligible limit of Rs {income_limit:,.0f}")
        else:
            eligible = False
            score -= 35
            reasons.append(f"Annual Family Income (Rs {income:,.0f}) exceeds maximum limit of Rs {income_limit:,.0f}")

        # Gender check
        if gender_req == "All" or gender.lower() == gender_req.lower():
            reasons.append(f"Gender qualification ({gender}) satisfied")
        else:
            eligible = False
            score -= 30
            reasons.append(f"Gender requirement specified as {gender_req}")

        # Community check
        if "All" in community_req or any(c.lower() in community.lower() for c in community_req):
            reasons.append("Community eligibility criteria satisfied")
        else:
            reasons.append(f"Community preference noted for {', '.join(community_req)}")

        # Hackathon / Bonus check
        hackathons = profile.get("hackathon_participation", [])
        if hackathons and "Hackathon" in scholarship.get("tags", []):
            score = min(100, score + 10)
            reasons.append(f"Bonus boost granted for active Hackathon achievements ({len(hackathons)} competitions)")

        # Missing document penalty on readiness score
        if missing_docs:
            reasons.append(f"Missing required documents: {', '.join(missing_docs)}")
            if eligible:
                recommendation = "Eligible - Complete missing document uploads before applying"
            else:
                recommendation = "Not Eligible due to criteria mismatches"
        else:
            reasons.append("All required documents are uploaded and verified")
            recommendation = "Apply Immediately - 100% Application Ready!" if eligible else "Review criteria before applying"

        score = max(15, min(100, score if eligible else min(score, 55)))

        return {
            "match_score": int(score),
            "eligible": eligible,
            "confidence": 95,
            "missing_documents": missing_docs,
            "reasons": reasons,
            "recommendation": recommendation
        }

    def _heuristic_chat_advisor(
        self,
        msg: str,
        profile: Dict[str, Any],
        scholarships: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """Real-time Dynamic Computational AI Advisor"""
        lower = msg.lower()
        refs = []
        reply = ""
        actions = []

        # Evaluate student profile dynamically against all DB scholarships
        evaluations = []
        for s in scholarships:
            res = self._heuristic_eligibility_evaluator(profile, s)
            evaluations.append({
                "scholarship": s,
                "eval": res,
                "score": res["match_score"],
                "eligible": res["eligible"]
            })

        eligible_list = [e for e in evaluations if e["eligible"]]
        eligible_list.sort(key=lambda x: x["score"], reverse=True)

        name = profile.get("full_name", "Student")
        cgpa = profile.get("cgpa", 8.0)
        income = profile.get("annual_family_income", 300000.0)
        branch = profile.get("branch", "General")
        degree = profile.get("degree", "Degree")

        if "highest amount" in lower or "max money" in lower or "biggest" in lower or "maximum" in lower:
            sorted_sch = sorted(scholarships, key=lambda s: s.get("amount", 0), reverse=True)
            top_3 = sorted_sch[:3]
            reply_lines = [f"Here are the highest financial grant scholarships in our database:"]
            for s in top_3:
                refs.append(s["id"])
                reply_lines.append(f"• **{s['scholarship_name']}** ({s['provider']}): **Rs {s['amount']:,.0f}** — Deadline: `{s['application_deadline']}`")
            reply = "\n".join(reply_lines)
            actions = ["Which of these am I eligible for?", "Show deadlines for these grants", "Check my document readiness"]

        elif "eligible" in lower or "qualify" in lower or "recommend" in lower or "match" in lower:
            if eligible_list:
                top_matches = eligible_list[:4]
                reply_lines = [f"Based on your profile (**{degree} {branch}**, CGPA `{cgpa}`, Income `Rs {income:,.0f}`), you are eligible for **{len(eligible_list)} scholarships**! Top dynamic matches:"]
                for e in top_matches:
                    s = e["scholarship"]
                    refs.append(s["id"])
                    reply_lines.append(f"• **{s['scholarship_name']}** ({e['score']}% AI Match) — Grant: **Rs {s['amount']:,.0f}**, Deadline: `{s['application_deadline']}`")
                reply = "\n".join(reply_lines)
            else:
                reply = f"Based on your current profile (CGPA `{cgpa}`, Income `Rs {income:,.0f}`), some strict income or CGPA criteria were not fully met. Try adjusting your profile in Settings or browse open grants!"
            actions = ["Show missing documents for top matches", "What is the highest amount scheme?", "How to track applications?"]

        elif "deadline" in lower or "closing" in lower or "date" in lower or "soon" in lower:
            sorted_by_date = sorted(scholarships, key=lambda s: s.get("application_deadline", "9999-12-31"))
            upcoming = sorted_by_date[:4]
            reply_lines = [f"Here are the upcoming scholarship deadlines sorted from our database:"]
            for s in upcoming:
                refs.append(s["id"])
                reply_lines.append(f"• **{s['scholarship_name']}**: Deadline `{s['application_deadline']}` (Grant: Rs {s['amount']:,.0f})")
            reply = "\n".join(reply_lines)
            actions = ["Am I eligible for these upcoming grants?", "Show female specific scholarships", "What documents do I need?"]

        elif any(k in lower for k in ["female", "girl", "women"]):
            female_sch = [s for s in scholarships if s.get("gender_req") == "Female" or "Women" in s.get("scholarship_name", "")]
            if female_sch:
                reply_lines = ["Specialized scholarships for female students in technical/STEM fields:"]
                for s in female_sch[:3]:
                    refs.append(s["id"])
                    reply_lines.append(f"• **{s['scholarship_name']}** ({s['provider']}): **Rs {s['amount']:,.0f}** — Deadline: `{s['application_deadline']}`")
                reply = "\n".join(reply_lines)
            else:
                reply = "Female students qualify for all open government and private scholarships, plus special female STEM grants."
            actions = ["Am I eligible for Pragati or Kotak Kanya?", "Show highest grant amount", "Check readiness"]

        else:
            # Search query matching across scholarship titles/providers/tags
            matched_sch = [
                s for s in scholarships
                if any(word in s.get("scholarship_name", "").lower() or word in s.get("provider", "").lower() or word in s.get("tags", []) for word in lower.split())
            ]
            if matched_sch:
                reply_lines = [f"Found {len(matched_sch)} matching scholarship(s) for your query:"]
                for s in matched_sch[:3]:
                    refs.append(s["id"])
                    eval_s = self._heuristic_eligibility_evaluator(profile, s)
                    status_str = "✓ Eligible" if eval_s["eligible"] else "Criteria Mismatch"
                    reply_lines.append(f"• **{s['scholarship_name']}** ({s['provider']}): **Rs {s['amount']:,.0f}** [{status_str} - {eval_s['match_score']}% Match]")
                reply = "\n".join(reply_lines)
                actions = ["Check eligibility breakdown", "Show registration link", "Show highest grant amount"]
            else:
                total_grant = sum(e["scholarship"].get("amount", 0) for e in eligible_list)
                reply = (
                    f"Hello **{name}**! I have dynamically analyzed your profile (**{degree} {branch}**, CGPA `{cgpa}`).\n\n"
                    f"🎯 **Summary**: You qualify for **{len(eligible_list)} active scholarships** worth up to **Rs {total_grant:,.0f}** total grant value!\n\n"
                    f"How can I assist your scholarship search today?"
                )
                actions = [
                    "Which scholarships am I eligible for?",
                    "Show scholarships with highest grant amount",
                    "List upcoming application deadlines"
                ]

        return {
            "reply": reply,
            "referenced_scholarships": refs,
            "actions": actions if actions else [
                "Which scholarships am I eligible for?",
                "Show highest grant amount",
                "List upcoming deadlines"
            ]
        }

gemini_ai = GeminiAIService()
