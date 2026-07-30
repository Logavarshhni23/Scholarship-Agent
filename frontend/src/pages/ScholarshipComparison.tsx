import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiService } from '../services/api';
import { Scholarship } from '../types';
import { GitCompare, Sparkles, Check, DollarSign, Calendar, FileText, Award, ExternalLink, Lock, UserCheck } from 'lucide-react';
import { getScholarshipOfficialUrl } from '../utils/url';
import { useAuth } from '../context/AuthContext';
import { hasStudentDetails } from '../utils/profile';

export const ScholarshipComparisonPage: React.FC = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawIds = searchParams.get('ids');
  const initialIds = rawIds ? rawIds.split(',') : ['sch-001', 'sch-002'];

  const [allScholarships, setAllScholarships] = useState<Scholarship[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>(initialIds);
  const [comparisonData, setComparisonData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const isProfileValid = hasStudentDetails(profile);

  useEffect(() => {
    apiService.getScholarships().then((data) => {
      setAllScholarships(data);
    });
  }, []);

  const fetchComparison = async (ids: string[]) => {
    if (!isProfileValid || ids.length < 2) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await apiService.compareScholarships(ids);
      setComparisonData(data);
    } catch (e) {
      console.warn(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedIds.length >= 2 && isProfileValid) {
      fetchComparison(selectedIds);
    } else {
      setLoading(false);
    }
  }, [selectedIds, isProfileValid]);

  const toggleSelectId = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length <= 2) {
        alert('Please keep at least 2 scholarships selected to compare.');
        return;
      }
      setSelectedIds(selectedIds.filter((i) => i !== id));
    } else {
      if (selectedIds.length >= 4) {
        alert('Maximum 4 scholarships allowed for comparison.');
        return;
      }
      setSelectedIds([...selectedIds, id]);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 text-xs font-semibold mb-2">
          <GitCompare className="w-3.5 h-3.5 text-violet-400" />
          <span>Side-by-Side Matrix</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white">Scholarship Comparison View</h1>
        <p className="text-xs text-slate-400 mt-1">
          Compare benefits, financial grant amount, application deadlines, CGPA eligibility, and required documents.
        </p>
      </div>

      {!isProfileValid ? (
        <div className="glass-panel p-12 text-center rounded-3xl border border-amber-500/30 max-w-2xl mx-auto space-y-5 my-8">
          <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white">Student Details Required to Compare</h2>
            <p className="text-xs text-slate-300 leading-relaxed max-w-md mx-auto">
              Side-by-side scholarship comparison details and matrix evaluation are locked until student details are completed in your profile.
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
      ) : (
        <>
          {/* Selector Pills */}
          <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-3">
            <label className="text-xs font-bold text-slate-300 block">Select Scholarships to Compare (2 to 4):</label>
            <div className="flex flex-wrap gap-2">
              {allScholarships.map((s) => {
                const isSelected = selectedIds.includes(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => toggleSelectId(s.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30'
                        : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    <span>{s.scholarship_name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Comparison Matrix View */}
          {loading ? (
            <div className="glass-panel p-12 text-center rounded-3xl space-y-4">
              <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-slate-300">Generating comparative matrix...</p>
            </div>
          ) : comparisonData ? (
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6 overflow-x-auto">
              {/* Table */}
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-300 bg-slate-900/80">
                    <th className="p-4 font-bold text-slate-400 uppercase tracking-wider w-48">Feature / Metric</th>
                    {comparisonData.scholarships.map((sch: Scholarship) => (
                      <th key={sch.id} className="p-4 font-extrabold text-indigo-300 min-w-[220px]">
                        <div className="space-y-1">
                          <div className="text-sm font-bold text-white line-clamp-1">{sch.scholarship_name}</div>
                          <div className="text-[10px] text-slate-400 font-normal">{sch.provider}</div>
                          <a
                            href={getScholarshipOfficialUrl(sch)}
                            target={getScholarshipOfficialUrl(sch) !== '#' ? '_blank' : undefined}
                            rel={getScholarshipOfficialUrl(sch) !== '#' ? 'noopener noreferrer' : undefined}
                            className="text-[10px] text-indigo-400 hover:underline flex items-center gap-1 font-semibold pt-0.5"
                          >
                            Official Site <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {comparisonData.comparison_matrix.map((row: any, idx: number) => (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-slate-900/30' : ''}>
                      <td className="p-4 font-bold text-slate-400 bg-slate-900/60">{row.feature}</td>
                      {comparisonData.scholarships.map((sch: Scholarship) => (
                        <td key={sch.id} className="p-4">
                          {row.feature.includes('Amount') ? (
                            <span className="font-extrabold text-emerald-400 text-sm">{row[sch.id]}</span>
                          ) : row.feature.includes('Deadline') ? (
                            <span className="font-semibold text-amber-300">{row[sch.id]}</span>
                          ) : (
                            <span>{row[sch.id]}</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* AI Verdict */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-950/60 to-violet-950/60 border border-indigo-800/50 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-indigo-300">AI Comparative Summary</h4>
                  <p className="text-xs text-slate-200 mt-1">{comparisonData.ai_verdict}</p>
                </div>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
};

