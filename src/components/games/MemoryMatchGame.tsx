import { useState, useEffect, useCallback, useRef } from 'react';
import {
  Anchor,
  Compass,
  Feather,
  Flame,
  Gem,
  Leaf,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { sound } from '../../utils/sound';
import { type Lang } from '../../utils/i18n';
import { ScoreSubmitBox } from '../ScoreSubmitBox';

interface MemoryMatchGameProps {
  lang: Lang;
  onSessionComplete: (xpEarned: number) => void;
}

type GameState = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

interface CardItem {
  uid: number;
  pairId: string;
  label: string;
  matched: boolean;
}

const SYMBOLS = [
  { id: 'sun', label: 'Sun', Icon: Sun, color: 'text-amber-600' },
  { id: 'moon', label: 'Moon', Icon: Moon, color: 'text-indigo-600' },
  { id: 'leaf', label: 'Leaf', Icon: Leaf, color: 'text-emerald-600' },
  { id: 'gem', label: 'Gem', Icon: Gem, color: 'text-teal-600' },
  { id: 'flame', label: 'Flame', Icon: Flame, color: 'text-orange-600' },
  { id: 'anchor', label: 'Anchor', Icon: Anchor, color: 'text-slate-700' },
  { id: 'compass', label: 'Compass', Icon: Compass, color: 'text-sky-600' },
  { id: 'feather', label: 'Feather', Icon: Feather, color: 'text-rose-600' },
];

function buildDeck(): CardItem[] {
  const doubled = [...SYMBOLS, ...SYMBOLS].map((item, idx) => ({
    uid: idx,
    pairId: item.id,
    label: item.label,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

export function MemoryMatchGame({ lang, onSessionComplete }: MemoryMatchGameProps) {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [cards, setCards] = useState<CardItem[]>(() => buildDeck());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState<number>(0);
  const [seconds, setSeconds] = useState<number>(0);
  const [locked, setLocked] = useState<boolean>(false);
  const timeoutRef = useRef<number | null>(null);

  const clearPendingTimeout = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const startGame = useCallback(() => {
    clearPendingTimeout();
    sound.tap();
    setCards(buildDeck());
    setFlipped([]);
    setMoves(0);
    setSeconds(0);
    setLocked(false);
    setGameState('PLAYING');
  }, []);

  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    const timer = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [gameState]);

  useEffect(() => {
    return () => clearPendingTimeout();
  }, []);

  const finalScore = Math.max(200, 2400 - moves * 45 - seconds * 10);

  const handleCardTap = (index: number) => {
    if (gameState !== 'PLAYING' || locked) return;
    if (flipped.includes(index) || cards[index].matched) return;

    sound.tap();
    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const [firstIdx, secondIdx] = nextFlipped;
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      if (cards[firstIdx].pairId === cards[secondIdx].pairId) {
        sound.merge();
        const updated = cards.map((card, i) =>
          i === firstIdx || i === secondIdx ? { ...card, matched: true } : card
        );
        setCards(updated);
        setFlipped([]);

        if (updated.every((c) => c.matched)) {
          sound.victory();
          const calculatedScore = Math.max(200, 2400 - nextMoves * 45 - seconds * 10);
          setGameState('GAME_OVER');
          onSessionComplete(Math.max(40, Math.round(calculatedScore / 15)));
        }
      } else {
        setLocked(true);
        timeoutRef.current = window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 620);
      }
    }
  };

  if (gameState === 'TITLE_MENU') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-medium text-emerald-700">Visual Memory · 8 Pairs</p>
        <h2 className="mt-1 text-2xl font-bold text-slate-900">Memory Flip Match</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
          {lang === 'bn'
            ? 'একই প্রতীকের ৮টি জোড়া কার্ড সবচেয়ে কম চালে এবং কম সময়ে মিলিয়ে ফেলুন।'
            : 'Flip two tiles at a time to uncover all 8 matching symbol pairs in the fewest moves and fastest time.'}
        </p>

        <button
          type="button"
          onClick={startGame}
          className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 active:scale-[0.98]"
        >
          {lang === 'bn' ? 'খেলা শুরু করুন' : 'Start Game'}
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
            <span className="block text-[11px] font-medium text-slate-500">Moves</span>
            <span className="font-mono text-lg font-bold tabular-nums text-slate-900">{moves}</span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
            <span className="block text-[11px] font-medium text-slate-500">Time</span>
            <span className="font-mono text-lg font-bold tabular-nums text-slate-900">{seconds}s</span>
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

      <div className="mx-auto grid max-w-[380px] grid-cols-4 gap-2.5">
        {cards.map((card, idx) => {
          const isOpen = card.matched || flipped.includes(idx);
          const sym = SYMBOLS.find((s) => s.id === card.pairId)!;
          const IconComponent = sym.Icon;

          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleCardTap(idx)}
              aria-label={isOpen ? card.label : `Hidden card ${idx + 1}`}
              className={`flex aspect-square min-h-[64px] items-center justify-center rounded-xl border text-center transition-all duration-150 ${
                card.matched
                  ? 'border-emerald-300 bg-emerald-50'
                  : isOpen
                    ? 'border-slate-300 bg-white shadow-xs'
                    : 'border-slate-200 bg-slate-100 hover:bg-slate-200/70 active:scale-[0.97]'
              }`}
            >
              {isOpen ? (
                <IconComponent className={`h-7 w-7 ${sym.color}`} aria-hidden="true" />
              ) : (
                <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {gameState === 'GAME_OVER' && (
        <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 text-center animate-pop">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">All Pairs Matched</p>
          <h3 className="mt-1 text-xl font-bold text-slate-900">
            Score: <span className="font-mono tabular-nums">{finalScore}</span>
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Completed in <span className="font-mono font-semibold tabular-nums">{moves}</span> moves and{' '}
            <span className="font-mono font-semibold tabular-nums">{seconds}s</span>.
          </p>
          <ScoreSubmitBox category="memory" score={finalScore} lang={lang} />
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
