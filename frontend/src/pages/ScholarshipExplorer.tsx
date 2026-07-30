import React, { useEffect, useState } from 'react';
import { Scholarship } from '../types';
import { apiService } from '../services/api';
import { ScholarshipCard } from '../components/ScholarshipCard';
import { EligibilityModal } from '../components/EligibilityModal';
import { Filter, Search, SlidersHorizontal, ArrowUpDown, GitCompare, Sparkles, ExternalLink, Globe, Lock, UserCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatExternalUrl } from '../utils/url';
import { useAuth } from '../context/AuthContext';
import { hasStudentDetails } from '../utils/profile';

export const ScholarshipExplorerPage: React.FC = () => {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSch, setSelectedSch] = useState<Scholarship | null>(null);

  const isProfileValid = hasStudentDetails(profile);

  // Filters state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [country, setCountry] = useState('India');
  const [degree, setDegree] = useState('All');
  const [gender, setGender] = useState('All');
  const [state, setState] = useState('All States');
  const [statusFilter, setStatusFilter] = useState('Active Only');
  const [sortBy, setSortBy] = useState('Highest Amount');

  // Dynamic Live Search state
  const [liveSearchResults, setLiveSearchResults] = useState<any | null>(null);
  const [isLiveSearching, setIsLiveSearching] = useState(false);

  // Compare selection state
  const [compareList, setCompareList] = useState<string[]>([]);

  const fetchScholarships = async () => {
    setLoading(true);
    try {
      const data = await apiService.getScholarships({
        category,
        country,
        degree,
        gender,
        state,
        search,
      });
      let filteredData = data;
      const today = new Date().toISOString().split('T')[0];
      if (statusFilter === 'Active Only') {
        filteredData = filteredData.filter(s => s.application_deadline >= today);
      }
      setScholarships(filteredData);
    } catch (err) {
      console.warn('Error fetching scholarships', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScholarships();
  }, [category, country, degree, gender, state, statusFilter, search]);

  const handleLiveWebSearch = async () => {
    if (!search.trim()) return;
    setIsLiveSearching(true);
    try {
      const res = await apiService.liveSearchScholarships(search);
      setLiveSearchResults(res);
    } catch (e) {
      console.warn('Live search error', e);
    } finally {
      setIsLiveSearching(false);
    }
  };

  const toggleCompare = (sch: Scholarship) => {
    if (compareList.includes(sch.id)) {
      setCompareList(compareList.filter((id) => id !== sch.id));
    } else {
      if (compareList.length >= 4) {
        alert('You can compare a maximum of 4 scholarships at once.');
        return;
      }
      setCompareList([...compareList, sch.id]);
    }
  };

  const sortedScholarships = [...scholarships].sort((a, b) => {
    if (sortBy === 'Highest Amount') return b.amount - a.amount;
    if (sortBy === 'Nearest Deadline') return a.application_deadline.localeCompare(b.application_deadline);
    if (sortBy === 'Minimum CGPA') return a.min_cgpa - b.min_cgpa;
    return 0;
  });

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Filter className="w-6 h-6 text-indigo-400" /> Scholarship Explorer
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Discover and filter verified scholarships across all streams.
          </p>
        </div>

        {compareList.length >= 2 && (
          <button
            onClick={() => navigate(`/compare?ids=${compareList.join(',')}`)}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-violet-600/30 animate-pulse"
          >
            <GitCompare className="w-4 h-4" />
            <span>Compare {compareList.length} Scholarships</span>
          </button>
        )}
      </div>

      {/* Mandatory Student Details Notice Banner */}
      {!isProfileValid && (
        <div className="p-5 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-amber-300">Student Details Required to View Full Scholarship Details</h3>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Scholarship amounts, eligibility reasoning, and application registration links are hidden until student profile details are provided.
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/profile')}
            className="px-5 py-2 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shrink-0 shadow-lg"
          >
            <UserCheck className="w-4 h-4" />
            <span>Fill Student Details</span>
          </button>
        </div>
      )}


      {/* Dynamic Search & Smart Multi-Filters Toolbar */}
      <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-4">
        <form onSubmit={(e) => { e.preventDefault(); handleLiveWebSearch(); }} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                if (!e.target.value) setLiveSearchResults(null);
              }}
              placeholder="Search by scholarship name, degree, state..."
              className="w-full bg-slate-900 border border-slate-700/70 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-all"
            />
          </div>
          <button
            type="submit"
            disabled={isLiveSearching}
            className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-all shrink-0"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isLiveSearching ? 'animate-spin' : ''}`} />
            <span>{isLiveSearching ? 'Searching...' : 'Live Search'}</span>
          </button>
        </form>

        {/* Filter Dropdowns Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-3 pt-2 border-t border-slate-800/80">
          <div>
            <label className="block text-[10px] text-slate-400 font-semibold mb-1">Country Scope</label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-semibold text-emerald-400"
            >
              <option value="India">India Only (Domestic)</option>
              <option value="International">International (Abroad)</option>
              <option value="All">All Countries</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 font-semibold mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="All">All Categories</option>
              <option value="Government">Government</option>
              <option value="Private">Private</option>
              <option value="International">International</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 font-semibold mb-1">Degree Program</label>
            <select
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="All">All Degrees & Streams</option>
              <option value="B.Tech">B.Tech / B.E (Engineering)</option>
              <option value="MBBS">MBBS / Medical / Nursing</option>
              <option value="B.Com">B.Com / BBA (Commerce & Finance)</option>
              <option value="BA LL.B">BA LL.B / Law</option>
              <option value="B.Des">B.Des / NIFT (Design & Fashion)</option>
              <option value="B.Sc">B.Sc / M.Sc (Sciences)</option>
              <option value="M.Tech">M.Tech / MS / Ph.D</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 font-semibold mb-1">Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="All">All Genders</option>
              <option value="Female">Female Only</option>
              <option value="Male">Male</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 font-semibold mb-1">State Scope</label>
            <select
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="All States">All States</option>
              <option value="Tamil Nadu">Tamil Nadu</option>
              <option value="Karnataka">Karnataka</option>
              <option value="Maharashtra">Maharashtra</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 font-semibold mb-1">Deadline Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="Active Only">Active / Open Only</option>
              <option value="All">All (Including Expired)</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 font-semibold mb-1">Sort By</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="Highest Amount">Highest Amount</option>
              <option value="Nearest Deadline">Nearest Deadline</option>
              <option value="Minimum CGPA">Minimum CGPA</option>
            </select>
          </div>
        </div>
      </div>

      {/* Dynamic Tavily Web Search Panel */}
      {liveSearchResults && (
        <div className="glass-panel p-6 rounded-3xl border border-indigo-500/40 bg-indigo-950/20 space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between border-b border-indigo-800/50 pb-3">
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-indigo-400 animate-spin" />
              <h3 className="font-bold text-sm text-indigo-200">
                Tavily Live Web Search Results for "{liveSearchResults.query}"
              </h3>
            </div>
            <button
              onClick={() => setLiveSearchResults(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Clear Live Results
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-slate-200 leading-relaxed">
            <strong className="text-indigo-300 block mb-1">AI Search Summary:</strong>
            {liveSearchResults.ai_answer}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {liveSearchResults.results?.map((res: any, idx: number) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                <h4 className="font-bold text-xs text-indigo-300 line-clamp-1">{res.title}</h4>
                <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{res.snippet}</p>
                <a
                  href={formatExternalUrl(res.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-emerald-400 hover:underline flex items-center gap-1 font-semibold pt-1"
                >
                  Visit Official Link <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Catalog Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 bg-slate-900 rounded-3xl" />
          ))}
        </div>
      ) : sortedScholarships.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-3xl space-y-3">
          <p className="text-sm text-slate-400">No scholarships matching your search criteria.</p>
          <button
            onClick={() => {
              setCategory('All');
              setCountry('India');
              setDegree('All');
              setGender('All');
              setState('All States');
              setSearch('');
              setLiveSearchResults(null);
            }}
            className="text-xs text-indigo-400 font-semibold hover:underline"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedScholarships.map((sch) => (
            <ScholarshipCard
              key={sch.id}
              scholarship={sch}
              onCheckEligibility={(s) => setSelectedSch(s)}
              onSelectCompare={(s) => toggleCompare(s)}
              isSelectedForCompare={compareList.includes(sch.id)}
            />
          ))}
        </div>
      )}

      {/* AI Eligibility Reasoning Modal */}
      {selectedSch && (
        <EligibilityModal
          scholarship={selectedSch}
          onClose={() => setSelectedSch(null)}
          onApplyTrack={(id) => {
            apiService.applyScholarship(id);
            navigate('/tracker');
          }}
        />
      )}
    </div>
  );
};
