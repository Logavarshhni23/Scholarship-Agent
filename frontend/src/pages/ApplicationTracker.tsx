import React, { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { Application } from '../types';
import { Briefcase, CheckCircle2, Clock, FileText, ChevronRight } from 'lucide-react';

const STAGES = ['Applied', 'Under Review', 'Interview', 'Selected', 'Rejected', 'Completed'];

export const ApplicationTrackerPage: React.FC = () => {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchApps = async () => {
    setLoading(true);
    try {
      const data = await apiService.getAppliedScholarships();
      setApplications(data);
    } catch (e) {
      console.warn(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, []);

  const handleUpdateStatus = async (appId: string, newStatus: string) => {
    try {
      await apiService.updateApplicationStatus(appId, newStatus);
      fetchApps();
    } catch (e) {
      console.warn(e);
    }
  };

  const getStatusColor = (st: string) => {
    switch (st) {
      case 'Selected':
      case 'Completed':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Interview':
        return 'bg-violet-500/10 text-violet-400 border-violet-500/30';
      case 'Under Review':
        return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30';
      case 'Rejected':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      default:
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold mb-2">
          <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
          <span>Application Pipeline</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white">Application Tracker & Lifecycle</h1>
        <p className="text-xs text-slate-400 mt-1">
          Monitor active applications through evaluation pipeline stages (Applied → Under Review → Interview → Selected).
        </p>
      </div>

      {/* Tracker List */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 bg-slate-900 rounded-3xl" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-3xl space-y-3">
          <p className="text-xs text-slate-400">No applications currently tracked.</p>
          <a href="/explorer" className="text-xs text-indigo-400 font-bold hover:underline">
            Explore Scholarships & Track Application
          </a>
        </div>
      ) : (
        <div className="space-y-6">
          {applications.map((app) => (
            <div key={app.id} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="font-bold text-base text-white">{app.scholarship_name}</h3>
                  <p className="text-xs text-slate-400">{app.provider} • Grant: Rs {app.amount.toLocaleString()}</p>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-extrabold border ${getStatusColor(app.status)}`}>
                    {app.status}
                  </span>

                  {/* Quick Status Shift Dropdown */}
                  <select
                    value={app.status}
                    onChange={(e) => handleUpdateStatus(app.id, e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
                  >
                    {STAGES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Lifecycle Progress Bar */}
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-2">
                {STAGES.map((stage, idx) => {
                  const isCurrent = app.status === stage;
                  const isPassed = STAGES.indexOf(app.status) >= idx;
                  return (
                    <div
                      key={stage}
                      className={`p-2.5 rounded-xl border text-center text-[10px] font-bold transition-all ${
                        isCurrent
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30'
                          : isPassed
                          ? 'bg-slate-900 text-slate-300 border-slate-700'
                          : 'bg-slate-950/40 text-slate-400 border-slate-800'
                      }`}
                    >
                      {stage}
                    </div>
                  );
                })}
              </div>

              <div className="text-[11px] text-slate-400 flex items-center gap-4 pt-1">
                <span>Applied Date: {app.applied_date}</span>
                <span>Deadline: {app.deadline}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
