import { useState, useEffect, useCallback } from 'react';
import { Delete, Lightbulb, RotateCcw } from 'lucide-react';
import { WORD_PUZZLES, type WordPuzzleItem } from '../../data/words';
import { sound } from '../../utils/sound';
import { type Lang } from '../../utils/i18n';
import { ScoreSubmitBox } from '../ScoreSubmitBox';

interface WordGuessGameProps {
  lang: Lang;
  onSessionComplete: (xpEarned: number) => void;
}

type GameState = 'TITLE_MENU' | 'PLAYING' | 'WON' | 'LOST';
type LetterState = 'correct' | 'present' | 'absent' | 'empty';

const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
];

function evaluateGuess(guess: string, target: string): LetterState[] {
  const result: LetterState[] = Array(5).fill('absent');
  const remaining: Record<string, number> = {};

  for (let i = 0; i < 5; i++) {
    if (guess[i] === target[i]) {
      result[i] = 'correct';
    } else {
      remaining[target[i]] = (remaining[target[i]] || 0) + 1;
    }
  }

  for (let i = 0; i < 5; i++) {
    if (result[i] === 'correct') continue;
    const ch = guess[i];
    if (remaining[ch] && remaining[ch] > 0) {
      result[i] = 'present';
      remaining[ch]--;
    }
  }
  return result;
}

function pickRandomPuzzle(): WordPuzzleItem {
  return WORD_PUZZLES[Math.floor(Math.random() * WORD_PUZZLES.length)];
}

export function WordGuessGame({ lang, onSessionComplete }: WordGuessGameProps) {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [puzzle, setPuzzle] = useState<WordPuzzleItem>(() => pickRandomPuzzle());
  const [guesses, setGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState<string>('');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [notice, setNotice] = useState<string>('');

  const startNewRound = useCallback(() => {
    sound.tap();
    setPuzzle(pickRandomPuzzle());
    setGuesses([]);
    setCurrent('');
    setShowHint(false);
    setNotice('');
    setGameState('PLAYING');
  }, []);

  const handleKey = useCallback(
    (key: string) => {
      if (gameState !== 'PLAYING') return;
      setNotice('');

      if (key === 'BACK') {
        if (current.length > 0) {
          sound.tap();
          setCurrent((c) => c.slice(0, -1));
        }
        return;
      }

      if (key === 'ENTER') {
        if (current.length < 5) {
          sound.error();
          setNotice('Enter all 5 letters first.');
          return;
        }
        const nextGuesses = [...guesses, current];
        setGuesses(nextGuesses);
        setCurrent('');

        if (current === puzzle.word) {
          sound.victory();
          setGameState('WON');
          const earnedScore = Math.max(400, 1400 - (nextGuesses.length - 1) * 180 - (showHint ? 150 : 0));
          onSessionComplete(Math.round(earnedScore / 10));
        } else if (nextGuesses.length >= 6) {
          sound.error();
          setGameState('LOST');
          onSessionComplete(25);
        } else {
          sound.merge();
        }
        return;
      }

      if (/^[A-Z]$/.test(key) && current.length < 5) {
        sound.tap();
        setCurrent((c) => c + key);
      }
    },
    [gameState, current, guesses, puzzle.word, showHint, onSessionComplete]
  );

  useEffect(() => {
    if (gameState !== 'PLAYING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') {
        handleKey('BACK');
      } else if (e.key === 'Enter') {
        handleKey('ENTER');
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        handleKey(e.key.toUpperCase());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gameState, handleKey]);

  // Aggregate keyboard letter colors
  const keyStatus: Record<string, LetterState> = {};
  guesses.forEach((guess) => {
    const evals = evaluateGuess(guess, puzzle.word);
    evals.forEach((st, idx) => {
      const ch = guess[idx];
      const existing = keyStatus[ch];
      if (existing === 'correct') return;
      if (existing === 'present' && st === 'absent') return;
      keyStatus[ch] = st;
    });
  });

  const earnedScore =
    gameState === 'WON'
      ? Math.max(400, 1400 - (guesses.length - 1) * 180 - (showHint ? 150 : 0))
      : 0;

  if (gameState === 'TITLE_MENU') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-medium text-emerald-700">Vocabulary Deduction · 6 Attempts</p>
        <h2 className="mt-1 text-2xl font-bold text-slate-900">5-Letter Word Deduction</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
          {lang === 'bn'
            ? '৬টি চেষ্টায় সঠিক ৫ অক্ষরের ইংরেজি শব্দটি অনুমান করুন। সবুজ মানে সঠিক জায়গায় সঠিক অক্ষর, হলুদ মানে শব্দে আছে কিন্তু অন্য জায়গায়।'
            : 'Guess the hidden 5-letter word in 6 attempts. Green tiles mark letters in the right spot; amber marks letters present elsewhere in the word.'}
        </p>
        <button
          type="button"
          onClick={startNewRound}
          className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 active:scale-[0.98]"
        >
          {lang === 'bn' ? 'খেলা শুরু করুন' : 'Start Word Puzzle'}
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            sound.tap();
            setShowHint(true);
          }}
          disabled={showHint}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-60"
        >
          <Lightbulb className="h-4 w-4" aria-hidden="true" />
          <span>{showHint ? 'Clue Shown' : 'Show Clue'}</span>
        </button>

        <button
          type="button"
          onClick={startNewRound}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>New Word</span>
        </button>
      </div>

      {showHint && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-center text-xs font-medium text-amber-900">
          Clue: {puzzle.hint}
        </div>
      )}

      {notice && (
        <p className="mb-3 text-center text-xs font-semibold text-rose-600">{notice}</p>
      )}

      {/* 6x5 Board */}
      <div className="mx-auto grid max-w-[300px] grid-rows-6 gap-1.5">
        {Array.from({ length: 6 }).map((_, rowIdx) => {
          const isSubmitted = rowIdx < guesses.length;
          const isActive = rowIdx === guesses.length && gameState === 'PLAYING';
          const rowText = isSubmitted ? guesses[rowIdx] : isActive ? current : '';
          const states = isSubmitted ? evaluateGuess(rowText, puzzle.word) : [];

          return (
            <div key={rowIdx} className="grid grid-cols-5 gap-1.5">
              {Array.from({ length: 5 }).map((__, colIdx) => {
                const char = rowText[colIdx] || '';
                const st: LetterState = isSubmitted ? states[colIdx] : 'empty';
                const tileColor =
                  st === 'correct'
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : st === 'present'
                      ? 'border-amber-500 bg-amber-500 text-white'
                      : st === 'absent'
                        ? 'border-slate-500 bg-slate-500 text-white'
                        : char
                          ? 'border-slate-400 bg-white text-slate-900'
                          : 'border-slate-200 bg-slate-50 text-slate-900';

                return (
                  <div
                    key={colIdx}
                    className={`flex aspect-square items-center justify-center rounded-lg border-2 font-mono text-lg font-bold transition-colors ${tileColor}`}
                  >
                    {char}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Touch Keyboard */}
      {gameState === 'PLAYING' ? (
        <div className="mx-auto mt-5 flex max-w-md flex-col gap-1.5 select-none">
          {KEY_ROWS.map((row, idx) => (
            <div key={idx} className="flex justify-center gap-1">
              {row.map((key) => {
                const st = keyStatus[key];
                const bgClass =
                  st === 'correct'
                    ? 'bg-emerald-600 text-white'
                    : st === 'present'
                      ? 'bg-amber-500 text-white'
                      : st === 'absent'
                        ? 'bg-slate-400 text-white'
                        : 'bg-slate-200 text-slate-900 hover:bg-slate-300';

                const isAction = key === 'ENTER' || key === 'BACK';

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleKey(key)}
                    aria-label={key === 'BACK' ? 'Backspace' : key}
                    className={`flex min-h-[44px] items-center justify-center rounded-lg font-mono text-xs font-semibold transition-transform active:scale-95 ${bgClass} ${
                      isAction ? 'px-2.5 sm:px-3.5' : 'flex-1 max-w-[38px]'
                    }`}
                  >
                    {key === 'BACK' ? <Delete className="h-4 w-4" aria-hidden="true" /> : key}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center animate-pop">
          <p className={`text-xs font-semibold uppercase tracking-wide ${gameState === 'WON' ? 'text-emerald-700' : 'text-rose-600'}`}>
            {gameState === 'WON' ? `Solved in ${guesses.length}/6` : 'Out of Attempts'}
          </p>
          <h3 className="mt-1 text-xl font-bold text-slate-900">
            Word: <span className="font-mono tracking-wider text-emerald-700">{puzzle.word}</span>
          </h3>
          <p className="mt-1 text-xs text-slate-600">{puzzle.hint}</p>
          {gameState === 'WON' && <ScoreSubmitBox category="wordguess" score={earnedScore} lang={lang} />}
          <button
            type="button"
            onClick={startNewRound}
            className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800 sm:w-auto"
          >
            {lang === 'bn' ? 'নতুন শব্দ খেলুন' : 'Play Next Word'}
          </button>
        </div>
      )}
    </div>
  );
}
