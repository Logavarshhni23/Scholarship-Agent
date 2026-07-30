import React, { useState } from 'react';
import { Scholarship } from '../types';
import { Bookmark, Sparkles, Calendar, DollarSign, ExternalLink, Award, FileText, Lock, UserCheck } from 'lucide-react';
import { apiService } from '../services/api';
import { getScholarshipOfficialUrl } from '../utils/url';
import { useAuth } from '../context/AuthContext';
import { hasStudentDetails } from '../utils/profile';
import { useNavigate } from 'react-router-dom';

interface Props {
  scholarship: Scholarship;
  matchScore?: number;
  onCheckEligibility?: (sch: Scholarship) => void;
  onSelectCompare?: (sch: Scholarship) => void;
  isSelectedForCompare?: boolean;
}

export const ScholarshipCard: React.FC<Props> = ({
  scholarship,
  matchScore = 85,
  onCheckEligibility,
  onSelectCompare,
  isSelectedForCompare = false,
}) => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const isProfileValid = hasStudentDetails(profile);

  const handleBookmarkToggle = async () => {
    if (!isProfileValid) {
      navigate('/profile');
      return;
    }
    setIsBookmarked(!isBookmarked);
    try {
      await apiService.toggleBookmark(scholarship.id, 'Favorite');
    } catch (e) {
      console.warn('Bookmark API call');
    }
  };

  const getMatchBadgeColor = (score: number) => {
    if (score >= 85) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    if (score >= 65) return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
    return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
  };

  return (
    <div className="glass-card rounded-2xl p-5 flex flex-col justify-between border border-slate-800 relative group overflow-hidden">
      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              {scholarship.category || 'Government'}
            </span>
            {isProfileValid ? (
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${getMatchBadgeColor(matchScore)} flex items-center gap-1`}>
                <Sparkles className="w-3 h-3" />
                {matchScore}% AI Match
              </span>
            ) : (
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full border bg-amber-500/10 text-amber-400 border-amber-500/30 flex items-center gap-1">
                <Lock className="w-3 h-3" />
                Student Details Required
              </span>
            )}
          </div>

          <button
            onClick={handleBookmarkToggle}
            className={`p-2 rounded-lg border transition-all ${
              isBookmarked
                ? 'bg-indigo-600 text-white border-indigo-500'
                : 'border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
            }`}
            title={isProfileValid ? "Save Scholarship" : "Complete Profile to Save"}
          >
            <Bookmark className="w-4 h-4" />
          </button>
        </div>

        {/* Title & Provider */}
        <h3 className="font-bold text-base text-slate-100 group-hover:text-indigo-400 transition-colors line-clamp-1">
          {scholarship.scholarship_name}
        </h3>
        <p className="text-xs text-slate-400 font-medium mt-0.5">{scholarship.provider}</p>

        {isProfileValid ? (
          <>
            {/* Criteria Pills */}
            <div className="grid grid-cols-2 gap-2 my-4 p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                <span>Rs {scholarship.amount?.toLocaleString() || 'N/A'}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Calendar className="w-3.5 h-3.5 text-violet-400" />
                <span>{scholarship.application_deadline}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>Min CGPA: {scholarship.min_cgpa}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <FileText className="w-3.5 h-3.5 text-indigo-400" />
                <span>{scholarship.required_documents?.length || 5} Docs</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
              {scholarship.description}
            </p>
          </>
        ) : (
          /* Locked Student Details Banner */
          <div className="my-4 p-4 rounded-xl bg-slate-900/90 border border-amber-500/30 space-y-2 text-center">
            <div className="flex items-center justify-center gap-1.5 text-amber-400 font-bold text-xs">
              <Lock className="w-4 h-4" />
              <span>Details Hidden</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-snug">
              Scholarship grant details, eligibility requirements, and registration links are locked until student details are entered.
            </p>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="space-y-2 pt-2 border-t border-slate-800/80">
        {isProfileValid ? (
          <>
            <div className="flex items-center gap-2">
              {onCheckEligibility && (
                <button
                  onClick={() => onCheckEligibility(scholarship)}
                  className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Check AI Reasoning
                </button>
              )}

              {onSelectCompare && (
                <button
                  onClick={() => onSelectCompare(scholarship)}
                  className={`py-2 px-3 rounded-xl border font-semibold text-xs transition-all ${
                    isSelectedForCompare
                      ? 'bg-violet-600/20 border-violet-500 text-violet-300'
                      : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {isSelectedForCompare ? 'Selected' : 'Compare'}
                </button>
              )}
            </div>

            <a
              href={getScholarshipOfficialUrl(scholarship)}
              target={getScholarshipOfficialUrl(scholarship) !== '#' ? '_blank' : undefined}
              rel={getScholarshipOfficialUrl(scholarship) !== '#' ? 'noopener noreferrer' : undefined}
              onClick={(e) => {
                if (getScholarshipOfficialUrl(scholarship) === '#') {
                  e.preventDefault();
                  alert('Direct application portal link is not available for this entry.');
                }
              }}
              className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-indigo-300 hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm"
            >
              <span>Direct Registration Portal</span>
              <ExternalLink className="w-3.5 h-3.5 text-indigo-400" />
            </a>
          </>
        ) : (
          <button
            onClick={() => navigate('/profile')}
            className="w-full py-2.5 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 text-amber-300 font-bold text-xs flex items-center justify-center gap-2 transition-all"
          >
            <UserCheck className="w-4 h-4 text-amber-400" />
            <span>Enter Student Details to Unlock</span>
          </button>
        )}
      </div>
    </div>
  );
};

