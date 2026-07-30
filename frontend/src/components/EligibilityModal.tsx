import React, { useEffect, useState } from 'react';
import { Scholarship, EligibilityResult } from '../types';
import { X, Sparkles, CheckCircle2, AlertTriangle, ArrowRight, ShieldCheck, Lock, UserCheck } from 'lucide-react';
import { apiService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { hasStudentDetails } from '../utils/profile';
import { useNavigate } from 'react-router-dom';

interface Props {
  scholarship: Scholarship;
  onClose: () => void;
  onApplyTrack?: (schId: string) => void;
}

export const EligibilityModal: React.FC<Props> = ({ scholarship, onClose, onApplyTrack }) => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<EligibilityResult | null>(null);
  const isProfileValid = hasStudentDetails(profile);

  useEffect(() => {
    if (!isProfileValid) {
      setLoading(false);
      return;
    }
    let isMounted = true;
    apiService
      .checkEligibility(scholarship.id)
      .then((res) => {
        if (isMounted) {
          setResult(res);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [scholarship.id, isProfileValid]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
      <div className="w-full max-w-2xl glass-panel rounded-3xl border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">{scholarship.scholarship_name}</h2>
              <p className="text-xs text-slate-400">Gemini 2.5 Flash Eligibility & Reasoning Matrix</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {!isProfileValid ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h3 className="text-base font-bold text-white">Student Details Required</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Scholarship details and AI eligibility evaluation cannot be generated without your student details (Degree, Branch, CGPA, Family Income, etc.).
                </p>
              </div>
              <button
                onClick={() => {
                  onClose();
                  navigate('/profile');
                }}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold text-xs inline-flex items-center gap-2 shadow-lg transition-all"
              >
                <UserCheck className="w-4 h-4" />
                <span>Fill Student Details in Profile</span>
              </button>
            </div>
          ) : loading ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-slate-300 font-medium">
                Gemini 2.5 Flash is analyzing your student profile against {scholarship.scholarship_name}...
              </p>
            </div>
          ) : result ? (
            <>
              {/* Match Overview Banner */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
                  <span className="text-xs text-slate-400 font-medium">Match Score</span>
                  <div className="text-3xl font-extrabold text-indigo-400 mt-1">{result.match_score}%</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
                  <span className="text-xs text-slate-400 font-medium">Eligibility Status</span>
                  <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border">
                    {result.eligible ? (
                      <span className="text-emerald-400 border-emerald-500/30 bg-emerald-500/10 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Eligible
                      </span>
                    ) : (
                      <span className="text-amber-400 border-amber-500/30 bg-amber-500/10 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> Criteria Mismatch
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-center">
                  <span className="text-xs text-slate-400 font-medium">AI Confidence</span>
                  <div className="text-3xl font-extrabold text-violet-400 mt-1">{result.confidence}%</div>
                </div>
              </div>

              {/* Reasons Breakdown */}
              <div className="space-y-3">
                <h4 className="text-xs uppercase font-bold tracking-wider text-slate-400 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-400" /> AI Logical Breakdown
                </h4>
                <div className="space-y-2">
                  {result.reasons.map((reason, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-900/50 border border-slate-800/80 text-xs text-slate-300 flex items-start gap-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{reason}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Missing Documents Warning */}
              {result.missing_documents.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                  <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Missing Required Documents ({result.missing_documents.length})</span>
                  </div>
                  <ul className="list-disc list-inside text-xs text-amber-200/80 pl-2 space-y-1">
                    {result.missing_documents.map((doc, i) => (
                      <li key={i}>{doc}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendation */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/60 to-violet-950/60 border border-indigo-800/50">
                <h5 className="text-xs font-bold text-indigo-300">Actionable Advice:</h5>
                <p className="text-xs text-slate-200 mt-1">{result.recommendation}</p>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-400 text-center py-8">Unable to generate AI analysis at this moment.</p>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
          >
            Close
          </button>

          {isProfileValid && onApplyTrack && (
            <button
              onClick={() => {
                onApplyTrack(scholarship.id);
                onClose();
              }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30"
            >
              <span>Track Application</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

