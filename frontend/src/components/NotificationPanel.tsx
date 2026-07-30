import React, { useEffect, useState } from 'react';
import { Bell, X, Check, AlertTriangle, Sparkles, FileText, Calendar } from 'lucide-react';
import { apiService } from '../services/api';
import { NotificationItem } from '../types';

export const NotificationPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    apiService.getNotifications().then((res) => setNotifications(res)).catch(() => {});
  }, []);

  const handleMarkRead = (id: string) => {
    apiService.markNotificationRead(id).then(() => {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    });
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'New Scholarship':
        return <Sparkles className="w-4 h-4 text-indigo-400" />;
      case 'Document Missing':
        return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case 'Deadline Reminder':
        return <Calendar className="w-4 h-4 text-violet-400" />;
      default:
        return <FileText className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="absolute right-0 mt-3 w-80 sm:w-96 glass-panel rounded-2xl border border-slate-700/80 shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-indigo-400" />
          <h3 className="font-semibold text-xs text-slate-100">Notification Center</h3>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60">
        {notifications.length === 0 ? (
          <p className="p-6 text-center text-xs text-slate-400">No active notifications</p>
        ) : (
          notifications.map((item) => (
            <div
              key={item.id}
              className={`p-3.5 flex items-start gap-3 hover:bg-slate-800/40 transition-colors ${
                !item.is_read ? 'bg-indigo-950/20' : ''
              }`}
            >
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 shrink-0">
                {getIcon(item.type)}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-slate-200">{item.title}</h4>
                  {!item.is_read && (
                    <button
                      onClick={() => handleMarkRead(item.id)}
                      className="text-[10px] text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      <Check className="w-3 h-3" /> Read
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1 leading-snug">{item.message}</p>
                <span className="text-[9px] text-slate-400 mt-1.5 block">
                  {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
