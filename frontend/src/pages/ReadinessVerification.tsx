import React, { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { ReadinessScore, DocumentItem } from '../types';
import { FileCheck, Upload, CheckCircle2, AlertTriangle, ShieldCheck, FileText, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const ReadinessVerificationPage: React.FC = () => {
  const { refreshProfile } = useAuth();
  const [readiness, setReadiness] = useState<ReadinessScore | null>(null);
  const [docData, setDocData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingDoc, setUploadingDoc] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const r = await apiService.getReadiness();
      const d = await apiService.getDocuments();
      setReadiness(r);
      setDocData(d);
    } catch (e) {
      console.warn(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUploadDoc = async (docName: string) => {
    setUploadingDoc(docName);
    try {
      await apiService.uploadDocument(docName);
      await refreshProfile();
      await loadData();
    } catch (e) {
      console.warn(e);
    } finally {
      setUploadingDoc(null);
    }
  };

  if (loading) {
    return (
      <div className="p-8 space-y-6 animate-pulse">
        <div className="h-40 bg-slate-900 rounded-3xl" />
        <div className="h-64 bg-slate-900 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 text-xs font-semibold mb-2">
          <FileCheck className="w-3.5 h-3.5 text-violet-400" />
          <span>Document Management Agent Integration</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white">Application Readiness & Document Verification</h1>
        <p className="text-xs text-slate-400 mt-1">
          Verification repository syncing document status across 7 mandatory scholarship credentials.
        </p>
      </div>

      {/* Hero Score Banner */}
      <div className="glass-panel p-8 rounded-3xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
        <div className="space-y-3 z-10 max-w-xl">
          <span className="text-xs uppercase font-bold tracking-wider text-indigo-400">Application Portfolio Score</span>
          <div className="flex items-baseline gap-3">
            <h2 className="text-5xl font-extrabold text-white">{readiness?.overall_score || 88}%</h2>
            <span className="text-lg font-bold text-emerald-400">{readiness?.status || 'Scholarship Ready'}</span>
          </div>
          <p className="text-xs text-slate-300">
            {readiness?.overall_score && readiness.overall_score >= 85
              ? 'Your profile & documents meet 88%+ of all scholarship application requirements!'
              : 'Complete uploading missing certificates to reach 95%+ readiness for instant application.'}
          </p>
        </div>

        {/* Radial Circular Graph */}
        <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
          <svg className="w-full h-full transform -rotate-90">
            <circle cx="72" cy="72" r="60" stroke="rgba(30, 41, 59, 0.8)" strokeWidth="12" fill="transparent" />
            <circle
              cx="72"
              cy="72"
              r="60"
              stroke="#6366f1"
              strokeWidth="12"
              strokeDasharray="377"
              strokeDashoffset={377 - (377 * (readiness?.overall_score || 88)) / 100}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute font-black text-xl text-white">
            {readiness?.overall_score || 88}%
          </div>
        </div>
      </div>

      {/* 7 Standard Documents Verification Table */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" /> Document Verification Checklist (7 Standard Docs)
          </h3>
          <span className="text-xs text-slate-400 font-semibold">
            {docData?.verified_count || 5} Verified / {docData?.missing_count || 2} Missing
          </span>
        </div>

        <div className="divide-y divide-slate-800/80">
          {docData?.documents.map((doc: DocumentItem, idx: number) => (
            <div key={idx} className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl border ${
                  doc.status === 'Verified'
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                    : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                }`}>
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-200">{doc.name}</h4>
                  <p className="text-[10px] text-slate-400">
                    {doc.status === 'Verified' ? `Verified on ${doc.last_updated}` : 'Required for full eligibility certification'}
                  </p>
                </div>
              </div>

              {doc.status === 'Verified' ? (
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                </span>
              ) : (
                <button
                  onClick={() => handleUploadDoc(doc.name)}
                  disabled={uploadingDoc === doc.name}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingDoc === doc.name ? 'Uploading...' : 'Upload Doc'}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations Box */}
      {readiness?.recommendations && (
        <div className="p-5 rounded-2xl bg-indigo-950/40 border border-indigo-800/50 space-y-2">
          <h4 className="text-xs font-bold text-indigo-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" /> Actionable Recommendations:
          </h4>
          <ul className="space-y-1 text-xs text-slate-300 list-disc list-inside">
            {readiness.recommendations.map((rec, i) => (
              <li key={i}>{rec}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
