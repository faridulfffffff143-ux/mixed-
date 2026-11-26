import { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw, Undo2 } from 'lucide-react';
import { sound } from '../../utils/sound';
import { type Lang } from '../../utils/i18n';
import { ScoreSubmitBox } from '../ScoreSubmitBox';

interface Game2048Props {
  lang: Lang;
  onSessionComplete: (xpEarned: number) => void;
}

type Grid = number[][];
type GameState = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';

const SIZE = 4;

function createEmptyGrid(): Grid {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => [...row]);
}

function addRandomTile(grid: Grid): Grid {
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] === 0) empty.push([r, c]);
    }
  }
  if (empty.length === 0) return grid;
  const [r, c] = empty[Math.floor(Math.random() * empty.length)];
  const next = cloneGrid(grid);
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function initBoard(): Grid {
  return addRandomTile(addRandomTile(createEmptyGrid()));
}

function slideRowLeft(row: number[]): { nextRow: number[]; gained: number; moved: boolean } {
  const nonZero = row.filter((v) => v !== 0);
  const merged: number[] = [];
  let gained = 0;

  for (let i = 0; i < nonZero.length; i++) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const val = nonZero[i] * 2;
      merged.push(val);
      gained += val;
      i++;
    } else {
      merged.push(nonZero[i]);
    }
  }

  while (merged.length < SIZE) merged.push(0);
  const moved = merged.some((v, idx) => v !== row[idx]);
  return { nextRow: merged, gained, moved };
}

function rotateClockwise(grid: Grid): Grid {
  const next = createEmptyGrid();
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      next[c][SIZE - 1 - r] = grid[r][c];
    }
  }
  return next;
}

function moveGrid(grid: Grid, dir: 'left' | 'right' | 'up' | 'down'): { next: Grid; gained: number; moved: boolean } {
  let working = cloneGrid(grid);
  const rotations = dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3;

  for (let i = 0; i < rotations; i++) working = rotateClockwise(working);

  let totalGained = 0;
  let anyMoved = false;
  const slid = working.map((row) => {
    const res = slideRowLeft(row);
    totalGained += res.gained;
    if (res.moved) anyMoved = true;
    return res.nextRow;
  });

  working = slid;
  for (let i = 0; i < (4 - rotations) % 4; i++) working = rotateClockwise(working);

  return { next: working, gained: totalGained, moved: anyMoved };
}

function hasValidMoves(grid: Grid): boolean {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (grid[r][c] === 0) return true;
      if (r + 1 < SIZE && grid[r][c] === grid[r + 1][c]) return true;
      if (c + 1 < SIZE && grid[r][c] === grid[r][c + 1]) return true;
    }
  }
  return false;
}

function tileStyle(value: number): string {
  switch (value) {
    case 0:
      return 'bg-slate-200/70 text-transparent';
    case 2:
      return 'bg-white text-slate-800 border border-slate-200 shadow-xs';
    case 4:
      return 'bg-amber-50 text-amber-900 border border-amber-200 shadow-xs';
    case 8:
      return 'bg-amber-200 text-amber-950';
    case 16:
      return 'bg-amber-400 text-white';
    case 32:
      return 'bg-orange-500 text-white';
    case 64:
      return 'bg-rose-500 text-white';
    case 128:
      return 'bg-emerald-500 text-white';
    case 256:
      return 'bg-emerald-600 text-white';
    case 512:
      return 'bg-teal-600 text-white';
    case 1024:
      return 'bg-teal-700 text-white';
    default:
      return 'bg-slate-900 text-amber-300';
  }
}

export function Game2048({ lang, onSessionComplete }: Game2048Props) {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [grid, setGrid] = useState<Grid>(() => initBoard());
  const [prevState, setPrevState] = useState<{ grid: Grid; score: number } | null>(null);
  const [score, setScore] = useState<number>(0);
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('playmint_best_2048') || '0');
    } catch {
      return 0;
    }
  });
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const xpAwardedRef = useRef<boolean>(false);

  const startNewGame = useCallback(() => {
    sound.tap();
    setGrid(initBoard());
    setScore(0);
    setPrevState(null);
    xpAwardedRef.current = false;
    setGameState('PLAYING');
  }, []);

  const performMove = useCallback(
    (dir: 'left' | 'right' | 'up' | 'down') => {
      if (gameState !== 'PLAYING') return;
      const { next, gained, moved } = moveGrid(grid, dir);
      if (!moved) return;

      setPrevState({ grid: cloneGrid(grid), score });
      const withTile = addRandomTile(next);
      const nextScore = score + gained;
      setGrid(withTile);
      setScore(nextScore);

      if (gained > 0) {
        sound.merge();
      } else {
        sound.tap();
      }

      if (nextScore > bestScore) {
        setBestScore(nextScore);
        try {
          localStorage.setItem('playmint_best_2048', String(nextScore));
        } catch {
          // Ignore storage error
        }
      }

      if (!hasValidMoves(withTile)) {
        sound.error();
        setGameState('GAME_OVER');
        if (!xpAwardedRef.current) {
          xpAwardedRef.current = true;
          onSessionComplete(Math.max(25, Math.min(250, Math.floor(nextScore / 20))));
        }
      }
    },
    [gameState, grid, score, bestScore, onSessionComplete]
  );

  const handleUndo = () => {
    if (!prevState || gameState !== 'PLAYING') return;
    sound.tap();
    setGrid(prevState.grid);
    setScore(prevState.score);
    setPrevState(null);
  };

  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowLeft' || e.key === 'a') performMove('left');
      if (e.key === 'ArrowRight' || e.key === 'd') performMove('right');
      if (e.key === 'ArrowUp' || e.key === 'w') performMove('up');
      if (e.key === 'ArrowDown' || e.key === 's') performMove('down');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, performMove]);

  if (gameState === 'TITLE_MENU') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-medium text-emerald-700">Number Logic Puzzle · Touch &amp; Keyboard</p>
        <h2 className="mt-1 text-2xl font-bold text-slate-900">Tile 2048 Classic</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
          {lang === 'bn'
            ? 'একই সংখ্যার টাইলগুলো সোয়াইপ বা তীর চিহ্ন দিয়ে একসাথে মেলান এবং ২০২৪ বা তার বেশি স্কোর তৈরি করুন।'
            : 'Swipe anywhere on the board or use the directional pad to slide tiles. Matching numbers merge into doubles—aim for the 2048 tile.'}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:max-w-xs">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs text-slate-500">Best Score</p>
            <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-slate-900">
              {bestScore.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs text-slate-500">Grid</p>
            <p className="mt-0.5 font-mono text-xl font-semibold tabular-nums text-slate-900">4 × 4</p>
          </div>
        </div>

        <button
          type="button"
          onClick={startNewGame}
          className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 active:scale-[0.98]"
        >
          {lang === 'bn' ? 'খেলা শুরু করুন' : 'Start Game'}
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
            <span className="block text-[11px] font-medium text-slate-500">Score</span>
            <span className="font-mono text-lg font-bold tabular-nums text-slate-900">{score}</span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2">
            <span className="block text-[11px] font-medium text-slate-500">Best</span>
            <span className="font-mono text-lg font-bold tabular-nums text-emerald-700">{bestScore}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!prevState || gameState !== 'PLAYING'}
            aria-label="Undo last move"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40"
          >
            <Undo2 className="h-4 w-4" aria-hidden="true" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={startNewGame}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Board */}
      <div
        className="mx-auto max-w-[360px] touch-none select-none rounded-2xl bg-slate-300/75 p-2.5 sm:p-3"
        onTouchStart={(e) => {
          const touch = e.touches[0];
          touchStartRef.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current) return;
          const touch = e.changedTouches[0];
          const dx = touch.clientX - touchStartRef.current.x;
          const dy = touch.clientY - touchStartRef.current.y;
          touchStartRef.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) {
            performMove(dx > 0 ? 'right' : 'left');
          } else {
            performMove(dy > 0 ? 'down' : 'up');
          }
        }}
      >
        <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
          {grid.flatMap((row, rIdx) =>
            row.map((val, cIdx) => (
              <div
                key={`${rIdx}-${cIdx}`}
                className={`flex aspect-square items-center justify-center rounded-xl font-mono text-lg font-bold tabular-nums transition-transform duration-150 sm:text-xl ${tileStyle(val)}`}
              >
                {val > 0 ? val : ''}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Mobile Touch Controls */}
      {gameState === 'PLAYING' && (
        <div className="mx-auto mt-4 grid max-w-[220px] grid-cols-3 gap-2">
          <div />
          <button
            type="button"
            onClick={() => performMove('up')}
            aria-label="Move tiles up"
            className="flex min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 active:bg-emerald-50 active:text-emerald-700"
          >
            <ArrowUp className="h-5 w-5" aria-hidden="true" />
          </button>
          <div />
          <button
            type="button"
            onClick={() => performMove('left')}
            aria-label="Move tiles left"
            className="flex min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 active:bg-emerald-50 active:text-emerald-700"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => performMove('down')}
            aria-label="Move tiles down"
            className="flex min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 active:bg-emerald-50 active:text-emerald-700"
          >
            <ArrowDown className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => performMove('right')}
            aria-label="Move tiles right"
            className="flex min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 active:bg-emerald-50 active:text-emerald-700"
          >
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Game Over Summary */}
      {gameState === 'GAME_OVER' && (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center animate-pop">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Round Complete</p>
          <h3 className="mt-1 text-xl font-bold text-slate-900">
            Final Score: <span className="font-mono tabular-nums">{score}</span>
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            You earned +{Math.max(25, Math.min(250, Math.floor(score / 20)))} XP toward your profile.
          </p>
          <ScoreSubmitBox category="2048" score={score} lang={lang} />
          <button
            type="button"
            onClick={startNewGame}
            className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800 sm:w-auto"
          >
            {lang === 'bn' ? 'আবার খেলুন' : 'Play Again'}
          </button>
        </div>
      )}
    </div>
  );
}
