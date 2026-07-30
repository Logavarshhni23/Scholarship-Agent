import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import { StudentProfile } from '../types';
import { User, Save, CheckCircle2, Sparkles } from 'lucide-react';

export const ProfileSettingsPage: React.FC = () => {
  const { profile, refreshProfile } = useAuth();
  const [formData, setFormData] = useState<Partial<StudentProfile>>({});
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  useEffect(() => {
    if (profile) {
      setFormData(profile);
    }
  }, [profile]);

  const handleChange = (field: keyof StudentProfile, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiService.updateProfile(formData);
      await refreshProfile();
      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 3000);
    } catch (err) {
      console.warn(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-5xl mx-auto">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold mb-2">
          <User className="w-3.5 h-3.5 text-indigo-400" />
          <span>Profile Evaluation Context</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white">Student Profile Management</h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure all 25 student profile metrics evaluated by Gemini 2.5 Flash for scholarship matching.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel p-8 rounded-3xl border border-slate-800 space-y-6">
        {/* Basic Personal Info */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-indigo-300 border-b border-slate-800 pb-2">1. Personal & Demographics</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Full Student Name</label>
              <input
                type="text"
                value={formData.full_name || ''}
                onChange={(e) => handleChange('full_name', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Gender</label>
              <select
                value={formData.gender || 'Female'}
                onChange={(e) => handleChange('gender', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Community Category</label>
              <select
                value={formData.community || 'OBC / General'}
                onChange={(e) => handleChange('community', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="OBC / General">OBC / General</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="EWS">EWS</option>
                <option value="Minority">Minority</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">State of Residence</label>
              <input
                type="text"
                value={formData.state || ''}
                onChange={(e) => handleChange('state', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Country</label>
              <input
                type="text"
                value={formData.country || ''}
                onChange={(e) => handleChange('country', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Annual Family Income (Rs)</label>
              <input
                type="number"
                value={formData.annual_family_income || 0}
                onChange={(e) => handleChange('annual_family_income', parseFloat(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Academic Details */}
        <div className="space-y-4 pt-2">
          <h3 className="text-sm font-bold text-indigo-300 border-b border-slate-800 pb-2">2. Academic Credentials</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Degree Program</label>
              <input
                type="text"
                value={formData.degree || ''}
                onChange={(e) => handleChange('degree', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Branch / Specialization</label>
              <input
                type="text"
                value={formData.branch || ''}
                onChange={(e) => handleChange('branch', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Current Year</label>
              <input
                type="text"
                value={formData.current_year || ''}
                onChange={(e) => handleChange('current_year', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Cumulative CGPA</label>
              <input
                type="number"
                step="0.01"
                value={formData.cgpa || 0}
                onChange={(e) => handleChange('cgpa', parseFloat(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">Academic Percentage (%)</label>
              <input
                type="number"
                step="0.1"
                value={formData.academic_percentage || 0}
                onChange={(e) => handleChange('academic_percentage', parseFloat(e.target.value))}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1 font-semibold">College / Institute</label>
              <input
                type="text"
                value={formData.college || ''}
                onChange={(e) => handleChange('college', e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Special Status Toggles */}
        <div className="space-y-4 pt-2">
          <h3 className="text-sm font-bold text-indigo-300 border-b border-slate-800 pb-2">3. Special Quota & Achievements</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <label className="flex items-center gap-2 bg-slate-900/80 p-3 rounded-xl border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.first_graduate_status || false}
                onChange={(e) => handleChange('first_graduate_status', e.target.checked)}
                className="rounded border-slate-700 text-indigo-600 focus:ring-0"
              />
              <span>First Graduate</span>
            </label>

            <label className="flex items-center gap-2 bg-slate-900/80 p-3 rounded-xl border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.ncc_nss || false}
                onChange={(e) => handleChange('ncc_nss', e.target.checked)}
                className="rounded border-slate-700 text-indigo-600 focus:ring-0"
              />
              <span>NCC / NSS</span>
            </label>

            <label className="flex items-center gap-2 bg-slate-900/80 p-3 rounded-xl border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.sports_quota || false}
                onChange={(e) => handleChange('sports_quota', e.target.checked)}
                className="rounded border-slate-700 text-indigo-600 focus:ring-0"
              />
              <span>Sports Quota</span>
            </label>

            <label className="flex items-center gap-2 bg-slate-900/80 p-3 rounded-xl border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.disability_status || false}
                onChange={(e) => handleChange('disability_status', e.target.checked)}
                className="rounded border-slate-700 text-indigo-600 focus:ring-0"
              />
              <span>PWD / Disability</span>
            </label>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 flex items-center justify-between">
          {successMsg ? (
            <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Profile Updated Successfully!
            </span>
          ) : (
            <span />
          )}

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs flex items-center gap-2 shadow-xl shadow-indigo-600/30 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
