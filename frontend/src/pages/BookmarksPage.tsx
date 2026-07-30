import React, { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { BookmarkItem, Scholarship } from '../types';
import { ScholarshipCard } from '../components/ScholarshipCard';
import { EligibilityModal } from '../components/EligibilityModal';
import { Bookmark, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const BookmarksPage: React.FC = () => {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTag, setActiveTag] = useState('All');
  const [selectedSch, setSelectedSch] = useState<Scholarship | null>(null);
  const navigate = useNavigate();

  const fetchBookmarks = async () => {
    setLoading(true);
    try {
      const data = await apiService.getBookmarks();
      setBookmarks(data);
    } catch (e) {
      console.warn(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const filtered = activeTag === 'All'
    ? bookmarks
    : bookmarks.filter(b => b.tag === activeTag);

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold mb-2">
          <Bookmark className="w-3.5 h-3.5 text-indigo-400" />
          <span>Saved Collection</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white">Bookmarked Scholarships</h1>
        <p className="text-xs text-slate-400 mt-1">
          Organize saved scholarships across tags: Favorite, Apply Later, Already Applied, Rejected, Selected.
        </p>
      </div>

      {/* Tags Filter Header */}
      <div className="flex flex-wrap gap-2">
        {['All', 'Favorite', 'Apply Later', 'Already Applied', 'Selected', 'Rejected'].map((tag) => (
          <button
            key={tag}
            onClick={() => setActiveTag(tag)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all ${
              activeTag === tag
                ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          {[1, 2].map((i) => (
            <div key={i} className="h-64 bg-slate-900 rounded-3xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel p-12 text-center rounded-3xl space-y-3">
          <p className="text-xs text-slate-400">No saved scholarships under '{activeTag}'.</p>
          <a href="/explorer" className="text-xs text-indigo-400 font-bold hover:underline">
            Browse Explorer Catalog
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item, idx) => (
            item.scholarship && (
              <ScholarshipCard
                key={idx}
                scholarship={item.scholarship}
                onCheckEligibility={(s) => setSelectedSch(s)}
              />
            )
          ))}
        </div>
      )}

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
