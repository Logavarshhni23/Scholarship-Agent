import React, { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { Clock, Calendar, AlertTriangle, CheckCircle2, RefreshCw, ExternalLink } from 'lucide-react';
import { formatExternalUrl } from '../utils/url';

export const DeadlineTrackerPage: React.FC = () => {
  const [deadlineData, setDeadlineData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchDeadlines = async () => {
    setLoading(true);
    try {
      const data = await apiService.agentDeadline();
      setDeadlineData(data);
    } catch (e) {
      console.warn(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeadlines();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CLOSING_SOON':
        return <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[10px] font-bold">Closing Soon (&lt; 30 Days)</span>;
      case 'ACTIVE':
        return <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">Open & Active</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/30 text-[10px] font-bold">Expired</span>;
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 text-xs font-semibold mb-2">
            <Clock className="w-3.5 h-3.5 text-violet-400" />
            <span>Deadline Agent Integration</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white">Scholarship Deadline Tracker</h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time synchronization with Deadline Agent displaying remaining countdown days and application opening dates.
          </p>
        </div>

        <button
          onClick={fetchDeadlines}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-800 text-xs font-bold text-slate-200 flex items-center gap-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Sync Deadlines</span>
        </button>
      </div>

      {/* Deadline Timeline Cards */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-slate-900 rounded-3xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {deadlineData?.deadlines.map((item: any) => (
            <div
              key={item.scholarship_id}
              className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-slate-700 transition-all"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-slate-100">{item.scholarship_name}</h3>
                  {getStatusBadge(item.status)}
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-400 pt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" /> Opens: {item.start_date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-violet-400" /> Deadline: {item.deadline}
                  </span>
                </div>
              </div>

              {/* Days Countdown */}
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Remaining</span>
                  <div className={`text-2xl font-extrabold ${item.days_remaining <= 30 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {item.days_remaining > 0 ? `${item.days_remaining} Days` : 'Expired'}
                  </div>
                </div>

                <a
                  href={formatExternalUrl(item.official_link)}
                  target={formatExternalUrl(item.official_link) !== '#' ? '_blank' : undefined}
                  rel={formatExternalUrl(item.official_link) !== '#' ? 'noopener noreferrer' : undefined}
                  title="Visit Official Portal"
                  className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white hover:border-slate-600 transition-all"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
