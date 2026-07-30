import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';

import { DashboardPage } from './pages/Dashboard';
import { ScholarshipExplorerPage } from './pages/ScholarshipExplorer';
import { PersonalizedRecommendationsPage } from './pages/PersonalizedRecommendations';
import { EligibilityCheckerPage } from './pages/EligibilityChecker';
import { ScholarshipComparisonPage } from './pages/ScholarshipComparison';
import { ReadinessVerificationPage } from './pages/ReadinessVerification';
import { DeadlineTrackerPage } from './pages/DeadlineTracker';
import { ApplicationTrackerPage } from './pages/ApplicationTracker';
import { BookmarksPage } from './pages/BookmarksPage';
import { AIChatAssistantPage } from './pages/AIChatAssistant';
import { AgentMeshConsolePage } from './pages/AgentMeshConsole';
import { ProfileSettingsPage } from './pages/ProfileSettings';

const queryClient = new QueryClient();

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <div className="flex min-h-screen bg-slate-950 text-slate-100">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0">
              <Navbar />
              <main className="flex-1 overflow-y-auto">
                <Routes>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/explorer" element={<ScholarshipExplorerPage />} />
                  <Route path="/recommendations" element={<PersonalizedRecommendationsPage />} />
                  <Route path="/eligibility" element={<EligibilityCheckerPage />} />
                  <Route path="/compare" element={<ScholarshipComparisonPage />} />
                  <Route path="/readiness" element={<ReadinessVerificationPage />} />
                  <Route path="/deadlines" element={<DeadlineTrackerPage />} />
                  <Route path="/tracker" element={<ApplicationTrackerPage />} />
                  <Route path="/bookmarks" element={<BookmarksPage />} />
                  <Route path="/chat" element={<AIChatAssistantPage />} />
                  <Route path="/agents" element={<AgentMeshConsolePage />} />
                  <Route path="/profile" element={<ProfileSettingsPage />} />
                </Routes>
              </main>
            </div>
          </div>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
