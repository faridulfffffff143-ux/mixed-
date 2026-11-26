import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { UI_TEXT, type Lang } from '../utils/i18n';

interface ScoreSubmitBoxProps {
  category: string;
  score: number;
  lang: Lang;
}

export function ScoreSubmitBox({ category, score, lang }: ScoreSubmitBoxProps) {
  const t = UI_TEXT[lang];
  const [nickname, setNickname] = useState<string>(() => {
    try {
      return localStorage.getItem('playmint_nickname') || '';
    } catch {
      return '';
    }
  });
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string>('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (trimmed.length < 2 || trimmed.length > 20) {
      setStatus('error');
      setErrorMsg('Nickname must be 2 to 20 characters.');
      return;
    }

    setStatus('saving');
    setErrorMsg('');

    try {
      localStorage.setItem('playmint_nickname', trimmed);
    } catch {
      // Ignore storage failures
    }

    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nickname: trimmed,
          category,
          score: Math.max(0, Math.round(score)),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus('error');
        setErrorMsg(data.error || 'Could not save score.');
        return;
      }
      setStatus('saved');
    } catch {
      setStatus('error');
      setErrorMsg('Network error while saving score.');
    }
  }

  if (status === 'saved') {
    return (
      <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
        <span>{t.scoreSaved}</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
      <input
        type="text"
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
        maxLength={20}
        placeholder={t.nicknamePlaceholder}
        aria-label="Player nickname"
        className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
      />
      <button
        type="submit"
        disabled={status === 'saving'}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60 whitespace-nowrap shrink-0"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        <span>{status === 'saving' ? 'Saving...' : t.submitScore}</span>
      </button>
      {status === 'error' && errorMsg && (
        <p className="text-xs font-medium text-rose-600 sm:basis-full">{errorMsg}</p>
      )}
    </form>
  );
}
