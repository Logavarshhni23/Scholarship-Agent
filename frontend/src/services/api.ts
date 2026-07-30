import axios from 'axios';
import {
  StudentProfile,
  Scholarship,
  EligibilityResult,
  RecommendationItem,
  Application,
  ReadinessScore,
  NotificationItem,
  ChatResponse,
  DashboardSummary
} from '../types';

const API = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject JWT token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('scholarship_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const apiService = {
  // Auth
  register: (data: any) => API.post('/auth/register', data).then((res) => res.data),
  login: (data: any) => API.post('/auth/login', data).then((res) => res.data),
  getMe: () => API.get('/auth/me').then((res) => res.data),

  // Profile
  getProfile: (): Promise<StudentProfile> => API.get('/profile').then((res) => res.data),
  updateProfile: (data: Partial<StudentProfile>): Promise<StudentProfile> => API.put('/profile/update', data).then((res) => res.data),

  // Scholarships
  getScholarships: (params?: any): Promise<Scholarship[]> => API.get('/scholarships', { params }).then((res) => res.data),
  getScholarshipById: (id: string): Promise<Scholarship> => API.get(`/scholarships/${id}`).then((res) => res.data),
  searchScholarships: (q: string): Promise<Scholarship[]> => API.get(`/scholarships/search?q=${encodeURIComponent(q)}`).then((res) => res.data),
  liveSearchScholarships: (q: string): Promise<any> => API.get(`/scholarships/live-search?q=${encodeURIComponent(q)}`).then((res) => res.data),
  getRecommendations: (sortBy: string = 'Highest Match'): Promise<RecommendationItem[]> =>
    API.post(`/scholarships/recommend?sort_by=${encodeURIComponent(sortBy)}`).then((res) => res.data),
  checkEligibility: (scholarshipId: string): Promise<EligibilityResult> =>
    API.post(`/scholarships/eligibility?scholarship_id=${scholarshipId}`).then((res) => res.data),
  compareScholarships: (scholarshipIds: string[]): Promise<any> =>
    API.post('/scholarships/compare', scholarshipIds).then((res) => res.data),

  // Bookmarks & Applications
  getBookmarks: (): Promise<any[]> => API.get('/scholarships/bookmark').then((res) => res.data),
  toggleBookmark: (scholarshipId: string, tag: string = 'Favorite') =>
    API.post(`/scholarships/bookmark?scholarship_id=${scholarshipId}&tag=${encodeURIComponent(tag)}`).then((res) => res.data),
  getAppliedScholarships: (): Promise<Application[]> => API.get('/scholarships/applied').then((res) => res.data),
  applyScholarship: (scholarshipId: string, notes: string = ''): Promise<Application> =>
    API.post(`/scholarships/applied?scholarship_id=${scholarshipId}&notes=${encodeURIComponent(notes)}`).then((res) => res.data),
  updateApplicationStatus: (appId: string, status: string, notes?: string): Promise<Application> =>
    API.put(`/scholarships/applied/${appId}`, { status, notes }).then((res) => res.data),

  // AI Chat
  sendChatMessage: (message: string, history: any[]): Promise<ChatResponse> =>
    API.post('/scholarships/chat', { message, history }).then((res) => res.data),

  // Dashboard & Readiness
  getDashboard: (): Promise<DashboardSummary> => API.get('/dashboard').then((res) => res.data),
  getReadiness: (): Promise<ReadinessScore> => API.get('/readiness').then((res) => res.data),

  // Documents & Notifications
  getDocuments: (): Promise<any> => API.get('/documents').then((res) => res.data),
  uploadDocument: (documentName: string): Promise<any> =>
    API.post(`/documents/upload?document_name=${encodeURIComponent(documentName)}`).then((res) => res.data),
  getNotifications: (): Promise<NotificationItem[]> => API.get('/notifications').then((res) => res.data),
  markNotificationRead: (id: string) => API.patch(`/notifications/${id}/read`).then((res) => res.data),

  // Inter-Agent REST endpoints
  agentDocumentVerify: (requiredDocs: string[]) => API.post('/agents/document-verify', requiredDocs).then((res) => res.data),
  agentPlacement: () => API.get('/agents/placement-recommend').then((res) => res.data),
  agentDeadline: () => API.get('/agents/deadline-sync').then((res) => res.data),
  agentHackathon: () => API.get('/agents/hackathon-boost').then((res) => res.data),
  agentAttendance: () => API.get('/agents/attendance-check').then((res) => res.data),
};
