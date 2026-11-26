import { useState, useEffect, useCallback } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_DECKS, type QuizDeck } from '../data/quizzes';
import { sound } from '../utils/sound';
import { type Lang } from '../utils/i18n';
import { ScoreSubmitBox } from './ScoreSubmitBox';

interface QuizPlayerProps {
  initialDeckId?: QuizDeck['id'];
  lang: Lang;
  onSessionComplete: (xpEarned: number) => void;
}

type QuizPhase = 'SELECT' | 'PLAYING' | 'SUMMARY';

export function QuizPlayer({ initialDeckId, lang, onSessionComplete }: QuizPlayerProps) {
  const [selectedDeck, setSelectedDeck] = useState<QuizDeck>(
    () => QUIZ_DECKS.find((d) => d.id === initialDeckId) || QUIZ_DECKS[0]
  );
  const [phase, setPhase] = useState<QuizPhase>(initialDeckId ? 'PLAYING' : 'SELECT');
  const [qIndex, setQIndex] = useState<number>(0);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(20);
  const [score, setScore] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);

  const startDeck = useCallback((deck: QuizDeck) => {
    sound.tap();
    setSelectedDeck(deck);
    setQIndex(0);
    setPickedIndex(null);
    setTimeLeft(20);
    setScore(0);
    setCorrectCount(0);
    setStreak(0);
    setPhase('PLAYING');
  }, []);

  useEffect(() => {
    if (initialDeckId) {
      const found = QUIZ_DECKS.find((d) => d.id === initialDeckId);
      if (found) {
        setSelectedDeck(found);
        setQIndex(0);
        setPickedIndex(null);
        setTimeLeft(20);
        setScore(0);
        setCorrectCount(0);
        setStreak(0);
        setPhase('PLAYING');
      }
    }
  }, [initialDeckId]);

  const currentQ = selectedDeck.questions[qIndex];

  useEffect(() => {
    if (phase !== 'PLAYING' || pickedIndex !== null) return;
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          sound.error();
          setPickedIndex(-1); // Timed out
          setStreak(0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase, pickedIndex, qIndex]);

  const handleAnswer = (optIdx: number) => {
    if (pickedIndex !== null) return;
    setPickedIndex(optIdx);

    if (optIdx === currentQ.correctIndex) {
      sound.success();
      const nextStreak = streak + 1;
      const timeBonus = timeLeft * 10;
      const streakBonus = Math.min(100, (nextStreak - 1) * 25);
      setStreak(nextStreak);
      setCorrectCount((c) => c + 1);
      setScore((s) => s + 200 + timeBonus + streakBonus);
    } else {
      sound.error();
      setStreak(0);
    }
  };

  const handleNext = () => {
    sound.tap();
    if (qIndex + 1 < selectedDeck.questions.length) {
      setQIndex((i) => i + 1);
      setPickedIndex(null);
      setTimeLeft(20);
    } else {
      sound.victory();
      setPhase('SUMMARY');
      onSessionComplete(Math.max(40, Math.round(score / 12)));
    }
  };

  if (phase === 'SELECT') {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold text-slate-900">
            {lang === 'bn' ? 'কুইজ বিষয় নির্বাচন করুন' : 'Choose a Knowledge Deck'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {lang === 'bn'
              ? 'প্রতিটি কুইজে ১০টি প্রশ্ন রয়েছে। সঠিক উত্তরের সাথে সংক্ষিপ্ত ব্যাখ্যাও দেখতে পাবেন।'
              : 'Each deck features 10 curated questions with instant fact-checked explanations after every turn.'}
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {QUIZ_DECKS.map((deck) => (
              <div
                key={deck.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-emerald-700">{deck.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{deck.questions.length} Questions</span>
                    <span aria-hidden="true">·</span>
                    <span>{deck.difficulty}</span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-bold text-slate-900">
                    {lang === 'bn' ? deck.titleBn : deck.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{deck.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => startDeck(deck)}
                  className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                >
                  {lang === 'bn' ? 'কুইজ শুরু করুন' : 'Start 10-Question Quiz'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'SUMMARY') {
    const total = selectedDeck.questions.length;
    const accuracy = Math.round((correctCount / total) * 100);
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-8 animate-pop">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          {selectedDeck.category} · Completed
        </p>
        <h2 className="mt-1 text-2xl font-bold text-slate-900">
          You scored <span className="font-mono tabular-nums text-emerald-700">{score}</span> points
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Correct Answers:{' '}
          <strong className="font-mono tabular-nums text-slate-900">
            {correctCount}/{total}
          </strong>{' '}
          ({accuracy}% accuracy)
        </p>

        <div className="mx-auto max-w-md">
          <ScoreSubmitBox category={selectedDeck.id} score={score} lang={lang} />
        </div>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => startDeck(selectedDeck)}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'bn' ? 'আবার খেলুন' : 'Retry This Quiz'}</span>
          </button>
          <button
            type="button"
            onClick={() => setPhase('SELECT')}
            className="inline-flex min-h-[46px] items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {lang === 'bn' ? 'অন্য কুইজ দেখুন' : 'Browse All Decks'}
          </button>
        </div>
      </div>
    );
  }

  const totalQuestions = selectedDeck.questions.length;
  const progressPct = Math.round(((qIndex + (pickedIndex !== null ? 1 : 0)) / totalQuestions) * 100);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      {/* Header Metrics */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-emerald-700">{selectedDeck.category}</p>
          <p className="text-xs text-slate-500">
            Question <span className="font-mono font-semibold tabular-nums">{qIndex + 1}</span> of{' '}
            <span className="font-mono font-semibold tabular-nums">{totalQuestions}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
            <span className="text-slate-500">Timer </span>
            <span className={`font-mono font-bold tabular-nums ${timeLeft <= 5 ? 'text-rose-600' : 'text-slate-900'}`}>
              {timeLeft}s
            </span>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
            <span className="text-slate-500">Score </span>
            <span className="font-mono font-bold tabular-nums text-emerald-700">{score}</span>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full bg-emerald-600 transition-all duration-200"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Question */}
      <h2 className="mt-5 text-lg font-bold leading-snug text-slate-900 sm:text-xl">
        {currentQ.question}
      </h2>

      {/* Options */}
      <div className="mt-5 grid gap-2.5">
        {currentQ.options.map((opt, idx) => {
          const isAnswered = pickedIndex !== null;
          const isCorrect = idx === currentQ.correctIndex;
          const isPicked = idx === pickedIndex;

          let styleClass =
            'border-slate-200 bg-white text-slate-800 hover:border-emerald-300 hover:bg-emerald-50/40';
          if (isAnswered) {
            if (isCorrect) {
              styleClass = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
            } else if (isPicked && !isCorrect) {
              styleClass = 'border-rose-400 bg-rose-50 text-rose-900';
            } else {
              styleClass = 'border-slate-200 bg-slate-50 text-slate-400';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isAnswered}
              onClick={() => handleAnswer(idx)}
              className={`flex min-h-[52px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${styleClass}`}
            >
              <span className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 font-mono text-xs font-semibold text-slate-700">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{opt}</span>
              </span>

              {isAnswered && isCorrect && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-label="Correct" />
              )}
              {isAnswered && isPicked && !isCorrect && (
                <XCircle className="h-5 w-5 shrink-0 text-rose-600" aria-label="Incorrect" />
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation + Next */}
      {pickedIndex !== null && (
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 animate-pop">
          <p className="text-xs font-semibold text-slate-700">
            {pickedIndex === currentQ.correctIndex
              ? 'Correct Answer!'
              : pickedIndex === -1
                ? 'Time Expired'
                : 'Not quite right'}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">{currentQ.explanation}</p>

          <button
            type="button"
            onClick={handleNext}
            className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800 sm:w-auto"
          >
            <span>
              {qIndex + 1 < totalQuestions ? 'Next Question' : 'View Final Results'}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
