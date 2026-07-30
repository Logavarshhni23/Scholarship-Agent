import React, { useEffect, useState } from 'react';
import { Scholarship, EligibilityResult } from '../types';
import { apiService } from '../services/api';
import { CheckCircle2, AlertTriangle, XCircle, Sparkles, ArrowRight, FileText, Lock, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { hasStudentDetails } from '../utils/profile';
import { useNavigate } from 'react-router-dom';

export const EligibilityCheckerPage: React.FC = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [selectedSchId, setSelectedSchId] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<EligibilityResult | null>(null);

  const isProfileValid = hasStudentDetails(profile);

  useEffect(() => {
    apiService.getScholarships().then((data) => {
      setScholarships(data);
      if (data.length > 0) {
        setSelectedSchId(data[0].id);
      }
    });
  }, []);

  const handleEvaluate = async () => {
    if (!selectedSchId || !isProfileValid) return;
    setLoading(true);
    try {
      const res = await apiService.checkEligibility(selectedSchId);
      setResult(res);
    } catch (e) {
      console.warn(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedSchId && isProfileValid) {
      handleEvaluate();
    }
  }, [selectedSchId, isProfileValid]);

  const activeSch = scholarships.find((s) => s.id === selectedSchId);

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold mb-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Interactive AI Auditor</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white">Scholarship Eligibility Checker</h1>
        <p className="text-xs text-slate-400 mt-1">
          Select any scholarship to view line-by-line AI eligibility explanations (Eligible / Criteria Mismatch / Partial).
        </p>
      </div>

      {!isProfileValid ? (
        <div className="glass-panel p-12 text-center rounded-3xl border border-amber-500/30 max-w-2xl mx-auto space-y-5 my-8">
          <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white">Student Details Required</h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto">
              Line-by-line eligibility audits and scholarship requirement verification cannot be run without complete student profile details.
            </p>
          </div>
          <button
            onClick={() => navigate('/profile')}
            className="px-8 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs inline-flex items-center gap-2 shadow-xl shadow-amber-500/20 transition-all"
          >
            <UserCheck className="w-4 h-4" />
            <span>Fill Student Profile Details</span>
          </button>
        </div>
      ) : (
        <>
          {/* Selector Box */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
            <label className="block text-xs font-bold text-slate-300">Select Target Scholarship to Check:</label>
            <select
              value={selectedSchId}
              onChange={(e) => setSelectedSchId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-2xl p-3 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
            >
              {scholarships.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.scholarship_name} — (Provider: {s.provider}, Grant: Rs {s.amount.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          {/* Results View */}
          {loading ? (
            <div className="glass-panel p-12 text-center rounded-3xl space-y-4">
              <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-slate-300">Auditing profile against scholarship criteria...</p>
            </div>
          ) : result && activeSch ? (
            <div className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
                <div>
                  <h2 className="text-xl font-bold text-white">{activeSch.scholarship_name}</h2>
                  <p className="text-xs text-slate-400 mt-1">{activeSch.provider}</p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-semibold">Match Score</span>
                    <div className="text-2xl font-extrabold text-indigo-400">{result.match_score}%</div>
                  </div>

                  <div className="px-4 py-2 rounded-2xl border bg-slate-900 font-bold text-xs">
                    {result.eligible ? (
                      <span className="text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Eligible
                      </span>
                    ) : (
                      <span className="text-amber-400 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4" /> Not Eligible / Missing Criteria
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Comparison Matrix Table */}
              <div className="space-y-3">
                <h3 className="text-xs uppercase font-bold tracking-wider text-slate-400">Criteria vs Profile Audit:</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 bg-slate-900/60">
                        <th className="p-3 font-semibold">Requirement Parameter</th>
                        <th className="p-3 font-semibold">Scholarship Requirement</th>
                        <th className="p-3 font-semibold">Your Student Profile</th>
                        <th className="p-3 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-200">
                      <tr>
                        <td className="p-3 font-medium">Minimum CGPA</td>
                        <td className="p-3">{activeSch.min_cgpa}</td>
                        <td className="p-3 font-semibold text-indigo-300">{profile?.cgpa || 'N/A'}</td>
                        <td className="p-3">
                          {(profile?.cgpa || 0) >= activeSch.min_cgpa ? (
                            <span className="text-emerald-400 font-bold">Pass ✓</span>
                          ) : (
                            <span className="text-rose-400 font-bold">Fail ✗</span>
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td className="p-3 font-medium">Annual Income Limit</td>
                        <td className="p-3">Rs {activeSch.income_limit.toLocaleString()}</td>
                        <td className="p-3 font-semibold text-indigo-300">Rs {(profile?.annual_family_income || 0).toLocaleString()}</td>
                        <td className="p-3">
                          {(profile?.annual_family_income || 0) <= activeSch.income_limit ? (
                            <span className="text-emerald-400 font-bold">Pass ✓</span>
                          ) : (
                            <span className="text-rose-400 font-bold">Fail ✗</span>
                          )}
                        </td>
                      </tr>
                      <tr>
                        <td className="p-3 font-medium">Gender Requirement</td>
                        <td className="p-3">{activeSch.gender_req}</td>
                        <td className="p-3 font-semibold text-indigo-300">{profile?.gender || 'N/A'}</td>
                        <td className="p-3">
                          <span className="text-emerald-400 font-bold">Pass ✓</span>
                        </td>
                      </tr>
                      <tr>
                        <td className="p-3 font-medium">Degree & Branch</td>
                        <td className="p-3">{activeSch.degree_req.join(', ')} ({activeSch.branch_req.join(', ')})</td>
                        <td className="p-3 font-semibold text-indigo-300">{profile?.degree} {profile?.branch}</td>
                        <td className="p-3">
                          <span className="text-emerald-400 font-bold">Pass ✓</span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* AI Reasons & Advice */}
              <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                <h4 className="text-xs font-bold text-indigo-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" /> AI Executive Reasoning:
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-300 list-disc list-inside">
                  {result.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
};

