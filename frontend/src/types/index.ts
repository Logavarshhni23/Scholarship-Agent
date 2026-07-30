export interface StudentProfile {
  user_id?: string;
  full_name: string;
  email?: string;
  college: string;
  university: string;
  degree: string;
  branch: string;
  current_year: string;
  cgpa: number;
  academic_percentage: number;
  annual_family_income: number;
  community: string;
  nationality: string;
  gender: string;
  state: string;
  country: string;
  skills: string[];
  achievements: string[];
  hackathon_participation: string[];
  internships: string[];
  research_papers: string[];
  disability_status: boolean;
  first_graduate_status: boolean;
  sports_quota: boolean;
  ncc_nss: boolean;
  languages: string[];
  current_documents: string[];
}

export interface Scholarship {
  id: string;
  scholarship_name: string;
  provider: string;
  country: string;
  state: string;
  website: string;
  description: str;
  eligibility_criteria: string;
  min_cgpa: number;
  income_limit: number;
  community_req: string[];
  gender_req: string;
  degree_req: string[];
  branch_req: string[];
  year_req: string[];
  required_documents: string[];
  application_start_date: string;
  application_deadline: string;
  benefits: string;
  amount: number;
  renewal_rules: string;
  official_link: string;
  application_mode: string;
  selection_process: string;
  tags: string[];
  category: string;
  difficulty: string;
}

export interface EligibilityResult {
  scholarship_id: string;
  match_score: number;
  eligible: boolean;
  confidence: number;
  missing_documents: string[];
  reasons: string[];
  recommendation: string;
}

export interface RecommendationItem {
  scholarship: Scholarship;
  eligibility: EligibilityResult;
  match_score: number;
  eligible: boolean;
  success_probability: number;
  difficulty: string;
  reasons: string[];
  missing_documents: string[];
  recommendation: string;
}

export interface Application {
  id: string;
  user_id: string;
  scholarship_id: string;
  scholarship_name: string;
  provider: string;
  amount: number;
  status: 'Applied' | 'Under Review' | 'Interview' | 'Selected' | 'Rejected' | 'Completed';
  applied_date: string;
  deadline: string;
  notes?: string;
  status_history: { status: string; timestamp: string }[];
}

export interface BookmarkItem {
  user_id: string;
  scholarship_id: string;
  tag: string;
  created_at: string;
  scholarship?: Scholarship;
}

export interface DocumentItem {
  name: string;
  status: 'Verified' | 'Pending' | 'Missing' | 'Uploaded';
  last_updated?: string | null;
  file_type?: string;
}

export interface ReadinessScore {
  overall_score: number;
  status: string;
  missing_documents: string[];
  missing_profile_fields: string[];
  verified_documents: string[];
  recommendations: string[];
}

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface ChatResponse {
  reply: string;
  referenced_scholarships: string[];
  actions: string[];
}

export interface DashboardSummary {
  profile_complete?: boolean;
  student_name: string;
  cgpa: number | null;
  degree_branch: string | null;
  total_scholarships_found: number;
  eligible_scholarships_count: number;
  total_potential_grant: number;
  readiness_percentage: number;
  readiness_status: string;
  applied_count: number;
  top_recommendations: RecommendationItem[];
  recent_activities: { id: string; action: string; target: string; time: string; type: string }[];
}
