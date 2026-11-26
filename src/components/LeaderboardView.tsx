import { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Trophy } from 'lucide-react';
import { type Lang } from '../utils/i18n';

interface ScoreEntry {
  id: string;
  nickname: string;
  category: string;
  score: number;
  createdAt: string;
}

interface LeaderboardViewProps {
  lang: Lang;
  onStartPlaying: () => void;
}

const CATEGORY_TABS = [
  { id: 'all', label: 'All' },
  { id: '2048', label: 'Tile 2048' },
  { id: 'memory', label: 'Memory' },
  { id: 'reflex', label: 'Reflex' },
  { id: 'wordguess', label: 'Word' },
  { id: 'quiz-gk', label: 'GK Quiz' },
  { id: 'quiz-science', label: 'Science' },
  { id: 'quiz-math', label: 'Math' },
  { id: 'quiz-heritage', label: 'Heritage' },
];

export function LeaderboardView({ lang, onStartPlaying }: LeaderboardViewProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [entries, setEntries] = useState<ScoreEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const fetchScores = useCallback(async (cat: string) => {
    setLoading(true);
    setError('');
    try {
      const qs = cat === 'all' ? '' : `?category=${encodeURIComponent(cat)}`;
      const res = await fetch(`/api/leaderboard${qs}`);
      if (!res.ok) throw new Error('Failed to load leaderboard');
      const data = await res.json();
      setEntries(Array.isArray(data.entries) ? data.entries : []);
    } catch {
      setError('Unable to load leaderboard right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchScores(activeCategory);
  }, [activeCategory, fetchScores]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            {lang === 'bn' ? 'কমিউনিটি লিডারবোর্ড' : 'Community High Scores'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {lang === 'bn'
              ? 'গেম বা কুইজ শেষ করে আপনার স্কোর এখানে সাবমিট করুন।'
              : 'Validated scores submitted by players after completing games and quizzes.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchScores(activeCategory)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveCategory(tab.id)}
            className={`min-h-[40px] rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeCategory === tab.id
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table / States */}
      <div className="mt-5">
        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        ) : entries.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
            <Trophy className="mx-auto h-8 w-8 text-amber-500" aria-hidden="true" />
            <h3 className="mt-3 text-base font-bold text-slate-900">No scores recorded yet</h3>
            <p className="mt-1 text-sm text-slate-600">
              Complete any game or quiz and submit your nickname to claim the top spot.
            </p>
            <button
              type="button"
              onClick={onStartPlaying}
              className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Play a Game Now
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Player</th>
                  <th className="px-4 py-3">Mode</th>
                  <th className="px-4 py-3 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {entries.map((entry, idx) => (
                  <tr key={entry.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-mono text-xs font-semibold tabular-nums text-slate-500">
                      #{idx + 1}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{entry.nickname}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {CATEGORY_TABS.find((t) => t.id === entry.category)?.label || entry.category}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold tabular-nums text-emerald-700">
                      {entry.score.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
