import React, { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { DashboardSummary, Scholarship } from '../types';
import { ScholarshipCard } from '../components/ScholarshipCard';
import { EligibilityModal } from '../components/EligibilityModal';
import { Sparkles, DollarSign, FileCheck, Clock, ArrowRight, ShieldCheck, CheckCircle2, Lock, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { hasStudentDetails } from '../utils/profile';

export const DashboardPage: React.FC = () => {
  const { profile } = useAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedSch, setSelectedSch] = useState<Scholarship | null>(null);
  const navigate = useNavigate();

  const isProfileValid = hasStudentDetails(profile);

  useEffect(() => {
    apiService
      .getDashboard()
      .then((data) => {
        setSummary(data);
        setLoading(false);
      })
      .catch((err) => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-32 bg-slate-900 rounded-3xl" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-900 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* SaaS Welcome Hero Banner */}
      <div className="relative rounded-3xl p-8 bg-gradient-to-r from-indigo-900/60 via-slate-900 to-violet-900/60 border border-indigo-500/20 overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -z-0" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              <span>AI Advisor Active</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
              Welcome back, {profile?.full_name || summary?.student_name || 'Student'} 👋
            </h1>
            <p className="text-xs md:text-sm text-slate-300">
              {isProfileValid
                ? `Evaluated ${summary?.total_scholarships_found || 0} scholarships for ${profile?.degree || 'Degree'} ${profile?.branch || ''} (CGPA ${profile?.cgpa || ''}).`
                : 'Complete your student details to unlock custom scholarship matching and full eligibility breakdown.'}
            </p>
          </div>

          <button
            onClick={() => navigate(isProfileValid ? '/recommendations' : '/profile')}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs flex items-center gap-2 shadow-xl shadow-indigo-600/30 transition-all shrink-0"
          >
            <span>{isProfileValid ? 'View Top Matches' : 'Complete Profile First'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Warning banner if student details are missing */}
      {!isProfileValid && (
        <div className="p-5 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-300">Student Details Required</h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Scholarship details, direct application links, and AI eligibility criteria are locked until student profile details are provided.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/profile')}
            className="px-6 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-2 shrink-0 shadow-lg"
          >
            <UserCheck className="w-4 h-4" />
            <span>Enter Student Details</span>
          </button>
        </div>
      )}


      {/* 4 Metric Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Eligible Scholarships</p>
            <h3 className="text-2xl font-extrabold text-white mt-1">
              {summary?.eligible_scholarships_count || 0} <span className="text-xs font-normal text-slate-400">/ {summary?.total_scholarships_found || 0}</span>
            </h3>
          </div>
          <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Potential Grant Value</p>
            <h3 className="text-2xl font-extrabold text-emerald-400 mt-1">
              Rs {(summary?.total_potential_grant || 0).toLocaleString()}
            </h3>
          </div>
          <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Application Readiness</p>
            <h3 className="text-2xl font-extrabold text-violet-400 mt-1">
              {summary?.readiness_percentage || 0}%
            </h3>
          </div>
          <div className="p-3 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
            <FileCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Tracked Applications</p>
            <h3 className="text-2xl font-extrabold text-amber-400 mt-1">
              {summary?.applied_count || 0} <span className="text-xs font-normal text-slate-400">Active</span>
            </h3>
          </div>
          <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Top AI Recommendations */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-slate-100">Top Recommended Scholarships</h2>
          </div>
          <button
            onClick={() => navigate('/explorer')}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
          >
            Explore Catalog <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {isProfileValid ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {summary?.top_recommendations.slice(0, 6).map((item, idx) => (
              <ScholarshipCard
                key={idx}
                scholarship={item.scholarship}
                matchScore={item.match_score}
                onCheckEligibility={(sch) => setSelectedSch(sch)}
              />
            ))}
          </div>
        ) : (
          <div className="glass-panel p-8 text-center rounded-3xl border border-slate-800 text-xs text-slate-400">
            Complete your student profile to see personalized scholarship recommendations here.
          </div>
        )}
      </div>

      {/* Readiness & Activity Timeline Dual Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Readiness Checklist */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-emerald-400" /> Application Readiness Portfolio
            </h3>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              {summary?.readiness_status || 'Not Started'}
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Mark Sheets & Student ID Verified</span>
              </div>
              <span className="text-[10px] text-emerald-400 font-bold">100%</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Community & Bank Passbook Verified</span>
              </div>
              <span className="text-[10px] text-emerald-400 font-bold">100%</span>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-amber-200">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <span>Income Certificate Upload Needed</span>
              </div>
              <button
                onClick={() => navigate('/readiness')}
                className="text-[10px] font-bold text-amber-400 underline"
              >
                Upload
              </button>
            </div>
          </div>
        </div>

        {/* Activity Logs */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
          <div className="border-b border-slate-800 pb-4">
            <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400" /> Recent AI Agent Timeline
            </h3>
          </div>

          <div className="space-y-3">
            {summary?.recent_activities.map((act) => (
              <div key={act.id} className="flex items-start gap-3 p-3 rounded-xl bg-slate-900/50 border border-slate-800/80">
                <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                <div className="flex-1 text-xs">
                  <p className="font-semibold text-slate-200">{act.action}</p>
                  <p className="text-slate-400 mt-0.5">{act.target}</p>
                </div>
                <span className="text-[10px] text-slate-400">{act.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Eligibility Modal */}
      {selectedSch && (
        <EligibilityModal
          scholarship={selectedSch}
          onClose={() => setSelectedSch(null)}
          onApplyTrack={(id) => {
            apiService.applyScholarship(id);
            navigate('/tracker');
          }}
        />
      )}
    </div>
  );
};
