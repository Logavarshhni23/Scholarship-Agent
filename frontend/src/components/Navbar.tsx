import React, { useState, useEffect } from 'react';
import { Search, Bell, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import { NotificationPanel } from './NotificationPanel';
import { useNavigate } from 'react-router-dom';

export const Navbar: React.FC = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(2);
  const [searchQuery, setSearchQuery] = useState('');
  const [readinessScore, setReadinessScore] = useState<number>(88);

  useEffect(() => {
    apiService.getReadiness().then((res) => {
      if (res && res.overall_score) {
        setReadinessScore(res.overall_score);
      }
    }).catch(() => {});
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explorer?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="h-16 bg-slate-950/80 backdrop-blur-md sticky top-0 z-20 border-b border-slate-800/60 px-6 flex items-center justify-between transition-all">
      {/* Clean Quick Search Bar */}
      <form onSubmit={handleSearchSubmit} className="relative w-72 md:w-96">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search scholarships, streams, states..."
          className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500/80 focus:bg-slate-900 transition-all"
        />
      </form>

      {/* Right Controls & Profile */}
      <div className="flex items-center gap-3">
        {/* Readiness Badge */}
        <button
          onClick={() => navigate('/readiness')}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold hover:bg-emerald-500/20 transition-all whitespace-nowrap"
        >
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>Readiness {readinessScore}%</span>
        </button>

        {/* Notifications Icon Button */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl border border-slate-800/80 hover:bg-slate-900 text-slate-300 transition-all"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full" />
            )}
          </button>

          {showNotifications && (
            <NotificationPanel onClose={() => setShowNotifications(false)} />
          )}
        </div>

        {/* Clean Profile Pill - Single Line Text */}
        <div
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2.5 cursor-pointer p-1.5 px-3 rounded-xl border border-slate-800/80 hover:bg-slate-900 hover:border-slate-700 transition-all whitespace-nowrap"
        >
          <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-md shrink-0">
            {profile?.full_name?.charAt(0) || 'A'}
          </div>
          <span className="hidden md:inline-block text-xs font-semibold text-slate-200">
            {profile?.full_name || 'Alex Morgan'} <span className="text-slate-400 font-normal">({profile?.degree || 'B.Tech'} {profile?.branch || 'CSE'})</span>
          </span>
        </div>
      </div>
    </header>
  );
};
