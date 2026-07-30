import React, { useEffect, useState } from 'react';
import { RecommendationItem, Scholarship } from '../types';
import { apiService } from '../services/api';
import { ScholarshipCard } from '../components/ScholarshipCard';
import { EligibilityModal } from '../components/EligibilityModal';
import { Sparkles, Award, CheckCircle2, TrendingUp, Filter, Lock, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { hasStudentDetails } from '../utils/profile';

export const PersonalizedRecommendationsPage: React.FC = () => {
  const { profile } = useAuth();
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('Highest Match');
  const [selectedSch, setSelectedSch] = useState<Scholarship | null>(null);
  const navigate = useNavigate();

  const isProfileValid = hasStudentDetails(profile);

  const fetchRecommendations = async (sort: string) => {
    if (!isProfileValid) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await apiService.getRecommendations(sort);
      setRecommendations(data);
    } catch (err) {
      console.warn('Error fetching recommendations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations(sortBy);
  }, [sortBy, isProfileValid]);

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>AI Reasoning Matrix</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white">Top Matches</h1>
          <p className="text-xs text-slate-400 mt-1">
            Personalized scholarship rankings evaluated using Gemini 2.5 Flash logical eligibility matching.
          </p>
        </div>

        {/* Sort Controls */}
        {isProfileValid && (
          <div className="flex items-center gap-2 glass-panel p-2 rounded-2xl border border-slate-800">
            <span className="text-xs text-slate-400 font-semibold px-2">Rank by:</span>
            {['Highest Match', 'Nearest Deadline', 'Highest Amount'].map((mode) => (
              <button
                key={mode}
                onClick={() => setSortBy(mode)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  sortBy === mode
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        )}
      </div>

      {!isProfileValid ? (
        <div className="glass-panel p-12 text-center rounded-3xl border border-amber-500/30 max-w-2xl mx-auto space-y-5 my-8">
          <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white">Student Details Missing</h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto">
              Personalized scholarship matches and details cannot be shown without complete student profile details (Full Name, College, Degree, Branch, and CGPA).
            </p>
          </div>
          <button
            onClick={() => navigate('/profile')}
            className="px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-2 shadow-xl shadow-amber-500/20 transition-all"
          >
            <UserCheck className="w-4 h-4" />
            <span>Complete Student Profile Details</span>
          </button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-72 bg-slate-900 rounded-3xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendations.map((item, idx) => (
            <div key={item.scholarship.id} className="relative">
              {/* Rank Tag */}
              <div className="absolute -top-3 left-4 z-10 px-3 py-1 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-[11px] font-extrabold shadow-lg flex items-center gap-1">
                <Award className="w-3 h-3" /> Rank #{idx + 1}
              </div>

              <ScholarshipCard
                scholarship={item.scholarship}
                matchScore={item.match_score}
                onCheckEligibility={(s) => setSelectedSch(s)}
              />

              {/* Extra Recommendation Details Footer */}
              <div className="-mt-3 pt-5 p-4 rounded-b-2xl bg-slate-900/90 border border-t-0 border-slate-800 text-xs flex items-center justify-between text-slate-400">
                <span className="flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                  Success Probability: <strong className="text-emerald-400">{item.success_probability}%</strong>
                </span>
                <span className="text-[10px] uppercase font-bold text-slate-400 px-2 py-0.5 rounded bg-slate-800">
                  {item.difficulty} Difficulty
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Eligibility Modal */}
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

