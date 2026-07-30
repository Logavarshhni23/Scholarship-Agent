import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { Bot, FileCheck, Briefcase, Clock, Award, CheckCircle2, Play, RefreshCw, Terminal } from 'lucide-react';

export const AgentMeshConsolePage: React.FC = () => {
  const [activeAgent, setActiveAgent] = useState('document');
  const [responseLog, setResponseLog] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const agents = [
    { id: 'document', name: 'Document Management Agent', endpoint: 'POST /api/agents/document-verify', icon: FileCheck, color: 'text-indigo-400' },
    { id: 'placement', name: 'Placement & Career Agent', endpoint: 'GET /api/agents/placement-recommend', icon: Briefcase, color: 'text-violet-400' },
    { id: 'deadline', name: 'Deadline Synchronization Agent', endpoint: 'GET /api/agents/deadline-sync', icon: Clock, color: 'text-amber-400' },
    { id: 'hackathon', name: 'Hackathon Finder Agent', endpoint: 'GET /api/agents/hackathon-boost', icon: Award, color: 'text-emerald-400' },
    { id: 'attendance', name: 'Attendance Verification Agent', endpoint: 'GET /api/agents/attendance-check', icon: CheckCircle2, color: 'text-cyan-400' },
  ];

  const executeAgent = async (agentId: string) => {
    setActiveAgent(agentId);
    setLoading(true);
    try {
      let res;
      if (agentId === 'document') {
        res = await apiService.agentDocumentVerify(['Income Certificate', 'Community Certificate', 'Mark Sheets']);
      } else if (agentId === 'placement') {
        res = await apiService.agentPlacement();
      } else if (agentId === 'deadline') {
        res = await apiService.agentDeadline();
      } else if (agentId === 'hackathon') {
        res = await apiService.agentHackathon();
      } else if (agentId === 'attendance') {
        res = await apiService.agentAttendance();
      }
      setResponseLog(res);
    } catch (e) {
      setResponseLog({ error: 'Failed executing REST communication payload' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    executeAgent('document');
  }, []);

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 text-xs font-semibold mb-2">
          <Bot className="w-3.5 h-3.5 text-violet-400 animate-pulse" />
          <span>Inter-Agent REST Communication Network</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white">Agent Mesh Live Console</h1>
        <p className="text-xs text-slate-400 mt-1">
          Inspect inter-agent REST API payloads exchanging verification, career placement, deadline sync, hackathon boosts, and attendance data.
        </p>
      </div>

      {/* Agents Selection Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
        {agents.map((ag) => {
          const Icon = ag.icon;
          const isSelected = activeAgent === ag.id;
          return (
            <button
              key={ag.id}
              onClick={() => executeAgent(ag.id)}
              className={`p-4 rounded-2xl border text-left flex flex-col justify-between space-y-3 transition-all ${
                isSelected
                  ? 'bg-indigo-600/20 border-indigo-500 shadow-xl shadow-indigo-600/20'
                  : 'glass-panel border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`p-2 rounded-xl bg-slate-900 ${ag.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <Play className={`w-3.5 h-3.5 ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`} />
              </div>
              <div>
                <h3 className="font-bold text-xs text-white line-clamp-1">{ag.name}</h3>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">{ag.endpoint}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Live REST Payload Inspector Terminal */}
      <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-indigo-400" />
            <h3 className="font-mono text-xs font-semibold text-slate-200">
              REST Response Terminal • {agents.find(a => a.id === activeAgent)?.endpoint}
            </h3>
          </div>
          <button
            onClick={() => executeAgent(activeAgent)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="p-6 bg-slate-950/90 font-mono text-xs text-emerald-400 overflow-x-auto min-h-[300px]">
          {loading ? (
            <div className="py-12 text-center text-slate-400 animate-pulse">
              Dispatching REST Request & Waiting for Inter-Agent Response...
            </div>
          ) : (
            <pre className="leading-relaxed">{JSON.stringify(responseLog, null, 2)}</pre>
          )}
        </div>
      </div>
    </div>
  );
};
