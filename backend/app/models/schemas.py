from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

# --- Auth Schemas ---
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: str = "student"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    email: str
    full_name: str

# --- Student Profile Schema ---
# NOTE: Defaults are intentionally BLANK/neutral (not a fake demo persona).
# A new user's profile must start empty so that "profile completeness" checks
# (frontend hasStudentDetails(), backend eligibility/recommendation logic)
# correctly detect that no real data has been entered yet. Do not reintroduce
# placeholder values like "Alex Morgan" / "B.Tech" / CGPA 8.65 here - that
# previously caused the app to suggest scholarships and compute eligibility
# for users who hadn't filled in any details.
class StudentProfile(BaseModel):
    user_id: Optional[str] = None
    full_name: str = ""
    email: Optional[str] = None
    college: str = ""
    university: str = ""
    degree: str = ""
    branch: str = ""
    current_year: str = ""
    cgpa: float = 0.0
    academic_percentage: float = 0.0
    annual_family_income: float = 0.0  # In local currency (e.g. INR / USD)
    community: str = "All"
    nationality: str = ""
    gender: str = "All"
    state: str = ""
    country: str = ""
    skills: List[str] = []
    achievements: List[str] = []
    hackathon_participation: List[str] = []
    internships: List[str] = []
    research_papers: List[str] = []
    disability_status: bool = False
    first_graduate_status: bool = False
    sports_quota: bool = False
    ncc_nss: bool = False
    languages: List[str] = []
    current_documents: List[str] = []

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    college: Optional[str] = None
    university: Optional[str] = None
    degree: Optional[str] = None
    branch: Optional[str] = None
    current_year: Optional[str] = None
    cgpa: Optional[float] = None
    academic_percentage: Optional[float] = None
    annual_family_income: Optional[float] = None
    community: Optional[str] = None
    nationality: Optional[str] = None
    gender: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    skills: Optional[List[str]] = None
    achievements: Optional[List[str]] = None
    hackathon_participation: Optional[List[str]] = None
    internships: Optional[List[str]] = None
    research_papers: Optional[List[str]] = None
    disability_status: Optional[bool] = None
    first_graduate_status: Optional[bool] = None
    sports_quota: Optional[bool] = None
    ncc_nss: Optional[bool] = None
    languages: Optional[List[str]] = None
    current_documents: Optional[List[str]] = None

# --- Scholarship Schema ---
class Scholarship(BaseModel):
    id: str
    scholarship_name: str
    provider: str
    country: str = "India"
    state: str = "All States"
    website: str
    description: str
    eligibility_criteria: str
    min_cgpa: float = 0.0
    income_limit: float = 800000.0
    community_req: List[str] = ["All"]
    gender_req: str = "All"
    degree_req: List[str] = ["All"]
    branch_req: List[str] = ["All"]
    year_req: List[str] = ["All"]
    required_documents: List[str] = [
        "Income Certificate",
        "Community Certificate",
        "Mark Sheets",
        "Bonafide",
        "Bank Passbook",
        "Passport Photo",
        "Student ID"
    ]
    application_start_date: str
    application_deadline: str
    benefits: str
    amount: float
    renewal_rules: str
    official_link: str
    application_mode: str = "Online"
    selection_process: str = "Merit & Income Evaluation"
    tags: List[str] = []
    category: str = "Government" # Government, Private, International
    difficulty: str = "Medium" # Easy, Medium, High

# --- AI Match & Eligibility Schemas ---
class EligibilityResult(BaseModel):
    scholarship_id: str
    match_score: int  # 0 to 100
    eligible: bool
    confidence: int  # 0 to 100
    missing_documents: List[str]
    reasons: List[str]
    recommendation: str

class ComparativeAnalysis(BaseModel):
    scholarships: List[Scholarship]
    comparison_table: List[Dict[str, Any]]
    ai_verdict: str

# --- Application Tracker Schema ---
class Application(BaseModel):
    id: Optional[str] = None
    user_id: str
    scholarship_id: str
    scholarship_name: str
    provider: str
    amount: float
    status: str = "Applied"  # Applied, Under Review, Interview, Selected, Rejected, Completed
    applied_date: str
    deadline: str
    notes: Optional[str] = ""
    status_history: List[Dict[str, str]] = []

class ApplicationUpdate(BaseModel):
    status: str
    notes: Optional[str] = None

# --- Bookmarks Schema ---
class Bookmark(BaseModel):
    user_id: str
    scholarship_id: str
    tag: str = "Favorite"  # Favorite, Apply Later, Already Applied, Rejected, Selected
    created_at: str

# --- Documents Schema ---
class DocumentItem(BaseModel):
    name: str
    status: str  # Verified, Pending, Missing, Uploaded
    last_updated: Optional[str] = None
    file_type: str = "PDF / Image"

class DocumentVerificationStatus(BaseModel):
    user_id: str
    documents: List[DocumentItem]
    verified_count: int
    missing_count: int

# --- Notification Schema ---
class Notification(BaseModel):
    id: str
    user_id: str
    title: str
    message: str
    type: str  # Application Open, Deadline Reminder, Document Missing, New Scholarship, Selection Update
    is_read: bool = False
    created_at: str

# --- Chat Assistant Schemas ---
class ChatMessage(BaseModel):
    role: str  # user or assistant
    content: str
    timestamp: str = Field(default_factory=lambda: datetime.now().isoformat())

class ChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []

class ChatResponse(BaseModel):
    reply: str
    referenced_scholarships: List[str] = []
    actions: List[str] = []

# --- Readiness Score Schema ---
class ReadinessScore(BaseModel):
    overall_score: int  # 0 - 100 %
    status: str  # Scholarship Ready, Nearly Ready, Action Needed
    missing_documents: List[str]
    missing_profile_fields: List[str]
    verified_documents: List[str]
    recommendations: List[str]
