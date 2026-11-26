import { useState, useEffect, useCallback, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { sound } from '../../utils/sound';
import { type Lang } from '../../utils/i18n';
import { ScoreSubmitBox } from '../ScoreSubmitBox';

interface ReflexSprintGameProps {
  lang: Lang;
  onSessionComplete: (xpEarned: number) => void;
}

type GameState = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

interface ColorOption {
  id: string;
  name: string;
  textClass: string;
  btnClass: string;
}

const COLORS: ColorOption[] = [
  { id: 'emerald', name: 'GREEN', textClass: 'text-emerald-600', btnClass: 'bg-emerald-600 hover:bg-emerald-700 text-white' },
  { id: 'amber', name: 'AMBER', textClass: 'text-amber-500', btnClass: 'bg-amber-500 hover:bg-amber-600 text-white' },
  { id: 'sky', name: 'BLUE', textClass: 'text-sky-600', btnClass: 'bg-sky-600 hover:bg-sky-700 text-white' },
  { id: 'rose', name: 'RED', textClass: 'text-rose-600', btnClass: 'bg-rose-600 hover:bg-rose-700 text-white' },
];

interface ChallengePrompt {
  word: ColorOption;
  ink: ColorOption;
  mode: 'INK' | 'WORD';
}

function nextChallenge(): ChallengePrompt {
  const word = COLORS[Math.floor(Math.random() * COLORS.length)];
  const ink = COLORS[Math.floor(Math.random() * COLORS.length)];
  const mode = Math.random() < 0.65 ? 'INK' : 'WORD';
  return { word, ink, mode };
}

export function ReflexSprintGame({ lang, onSessionComplete }: ReflexSprintGameProps) {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [totalTaps, setTotalTaps] = useState<number>(0);
  const [challenge, setChallenge] = useState<ChallengePrompt>(() => nextChallenge());
  const promptTimeRef = useRef<number>(Date.now());
  const reactionSumRef = useRef<number>(0);

  const startGame = useCallback(() => {
    sound.tap();
    setTimeLeft(30);
    setScore(0);
    setStreak(0);
    setCorrectCount(0);
    setTotalTaps(0);
    reactionSumRef.current = 0;
    setChallenge(nextChallenge());
    promptTimeRef.current = Date.now();
    setGameState('PLAYING');
  }, []);

  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          sound.victory();
          setGameState('GAME_OVER');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [gameState]);

  useEffect(() => {
    if (gameState === 'GAME_OVER' && totalTaps > 0) {
      onSessionComplete(Math.max(30, Math.min(200, Math.round(score / 12))));
    }
  }, [gameState, score, totalTaps, onSessionComplete]);

  const handleTap = (chosenId: string) => {
    if (gameState !== 'PLAYING') return;
    const elapsed = Date.now() - promptTimeRef.current;
    const expectedId = challenge.mode === 'INK' ? challenge.ink.id : challenge.word.id;

    setTotalTaps((n) => n + 1);
    if (chosenId === expectedId) {
      sound.merge();
      const nextStreak = streak + 1;
      const bonus = Math.min(80, nextStreak * 10);
      setStreak(nextStreak);
      setCorrectCount((c) => c + 1);
      reactionSumRef.current += elapsed;
      setScore((s) => s + 100 + bonus);
    } else {
      sound.error();
      setStreak(0);
      setScore((s) => Math.max(0, s - 30));
    }

    setChallenge(nextChallenge());
    promptTimeRef.current = Date.now();
  };

  const accuracy = totalTaps > 0 ? Math.round((correctCount / totalTaps) * 100) : 0;
  const avgMs = correctCount > 0 ? Math.round(reactionSumRef.current / correctCount) : 0;

  if (gameState === 'TITLE_MENU') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-medium text-emerald-700">Cognitive Speed · 30s Sprint</p>
        <h2 className="mt-1 text-2xl font-bold text-slate-900">Color-Word Reflex Sprint</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
          {lang === 'bn'
            ? '৩০ সেকেন্ডের মধ্যে নির্দেশ অনুযায়ী শব্দের রঙ অথবা লেখা রঙের বাটনে দ্রুত ট্যাপ করুন!'
            : 'Train focus and reaction speed in 30 seconds. Follow the prompt above each word to tap either its INK color or the written WORD.'}
        </p>

        <button
          type="button"
          onClick={startGame}
          className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 active:scale-[0.98]"
        >
          {lang === 'bn' ? 'খেলা শুরু করুন' : 'Start 30s Sprint'}
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
            <span className="block text-[11px] font-medium text-slate-500">Time</span>
            <span className="font-mono text-lg font-bold tabular-nums text-rose-600">{timeLeft}s</span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
            <span className="block text-[11px] font-medium text-slate-500">Score</span>
            <span className="font-mono text-lg font-bold tabular-nums text-slate-900">{score}</span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
            <span className="block text-[11px] font-medium text-slate-500">Streak</span>
            <span className="font-mono text-lg font-bold tabular-nums text-emerald-700">{streak}×</span>
          </div>
        </div>

        <button
          type="button"
          onClick={startGame}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Restart</span>
        </button>
      </div>

      {gameState === 'PLAYING' ? (
        <div className="mx-auto max-w-md">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-8 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              {challenge.mode === 'INK' ? 'Tap the INK COLOR' : 'Tap the WRITTEN WORD'}
            </p>
            <p className={`mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl ${challenge.ink.textClass}`}>
              {challenge.word.name}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            {COLORS.map((color) => (
              <button
                key={color.id}
                type="button"
                onClick={() => handleTap(color.id)}
                className={`min-h-[56px] rounded-xl px-4 py-3 text-base font-bold transition-transform active:scale-[0.97] ${color.btnClass}`}
              >
                {color.name}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center animate-pop">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Sprint Complete</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">
            Score: <span className="font-mono tabular-nums">{score}</span>
          </h3>
          <div className="mt-3 flex items-center justify-center gap-6 text-xs text-slate-600">
            <span>
              Accuracy: <strong className="font-mono tabular-nums text-slate-900">{accuracy}%</strong>
            </span>
            <span>
              Avg Reaction: <strong className="font-mono tabular-nums text-slate-900">{avgMs} ms</strong>
            </span>
          </div>
          <ScoreSubmitBox category="reflex" score={score} lang={lang} />
          <button
            type="button"
            onClick={startGame}
            className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800 sm:w-auto"
          >
            {lang === 'bn' ? 'আবার খেলুন' : 'Play Again'}
          </button>
        </div>
      )}
    </div>
  );
}
