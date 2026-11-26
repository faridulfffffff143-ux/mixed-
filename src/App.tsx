import { Suspense, lazy, useState, useCallback } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Gamepad2,
  Globe,
  Home,
  LayoutGrid,
  Scale,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AdSlot } from './components/AdSlot';
import { QUIZ_DECKS, type QuizDeck } from './data/quizzes';
import { UI_TEXT, type Lang } from './utils/i18n';
import { sound } from './utils/sound';

const Game2048 = lazy(() =>
  import('./components/games/Game2048').then((m) => ({ default: m.Game2048 }))
);
const MemoryMatchGame = lazy(() =>
  import('./components/games/MemoryMatchGame').then((m) => ({ default: m.MemoryMatchGame }))
);
const ReflexSprintGame = lazy(() =>
  import('./components/games/ReflexSprintGame').then((m) => ({ default: m.ReflexSprintGame }))
);
const WordGuessGame = lazy(() =>
  import('./components/games/WordGuessGame').then((m) => ({ default: m.WordGuessGame }))
);
const QuizPlayer = lazy(() =>
  import('./components/QuizPlayer').then((m) => ({ default: m.QuizPlayer }))
);
const LeaderboardView = lazy(() =>
  import('./components/LeaderboardView').then((m) => ({ default: m.LeaderboardView }))
);
const LegalHub = lazy(() =>
  import('./components/LegalHub').then((m) => ({ default: m.LegalHub }))
);

type ViewRoute =
  | { type: 'home' }
  | { type: 'games-hub' }
  | { type: 'game'; gameId: '2048' | 'memory' | 'reflex' | 'wordguess' }
  | { type: 'quizzes'; deckId?: QuizDeck['id'] }
  | { type: 'leaderboard' }
  | { type: 'legal'; tab: 'adsense' | 'privacy' | 'terms' | 'about' | 'contact' };

interface GameCatalogItem {
  id: '2048' | 'memory' | 'reflex' | 'wordguess';
  title: string;
  titleBn: string;
  category: string;
  duration: string;
  description: string;
  image: string;
}

const GAMES_CATALOG: GameCatalogItem[] = [
  {
    id: '2048',
    title: 'Tile 2048 Classic',
    titleBn: 'টাইল ২০৪৮ ক্লাসিক',
    category: 'Number Logic',
    duration: '2–5 min',
    description: 'Swipe or tap arrows to merge matching number tiles and reach 2048.',
    image: '/src/assets/images/thumb_game_2048_1795706697716.jpg',
  },
  {
    id: 'memory',
    title: 'Memory Flip Match',
    titleBn: 'মেমোরি ফ্লিপ ম্যাচ',
    category: 'Visual Recall',
    duration: '1–2 min',
    description: 'Uncover all 8 matching symbol pairs in the fewest moves and fastest time.',
    image: '/src/assets/images/thumb_game_memory_1795706697722.jpg',
  },
  {
    id: 'wordguess',
    title: '5-Letter Word Deduction',
    titleBn: '৫-অক্ষরের শব্দ অনুমান',
    category: 'Word Puzzle',
    duration: '2–3 min',
    description: 'Deduce the hidden 5-letter English word within 6 attempts using color clues.',
    image: '/src/assets/images/thumb_game_word_1795706698688.jpg',
  },
  {
    id: 'reflex',
    title: 'Color-Word Reflex Sprint',
    titleBn: 'কালার-ওয়ার্ড রিফ্লেক্স',
    category: 'Focus Speed',
    duration: '30 sec',
    description: 'High-speed Stroop challenge measuring accuracy and millisecond reaction time.',
    image: '/src/assets/images/thumb_quiz_hub_1795706698412.jpg',
  },
];

function ResilientImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-emerald-50 via-slate-100 to-amber-50 p-4 text-center ${className || ''}`}
      >
        <div>
          <Gamepad2 className="mx-auto h-7 w-7 text-emerald-700" aria-hidden="true" />
          <p className="mt-1.5 text-xs font-semibold text-slate-700">{alt}</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

function PanelLoader() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8">
      <div className="h-6 w-48 animate-pulse rounded-lg bg-slate-200" />
      <div className="mt-4 h-48 animate-pulse rounded-xl bg-slate-100" />
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem('playmint_lang') === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });
  const [muted, setMuted] = useState<boolean>(() => sound.isMuted());
  const [view, setView] = useState<ViewRoute>({ type: 'home' });

  const [xp, setXp] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('playmint_xp') || '0');
    } catch {
      return 0;
    }
  });
  const [sessions, setSessions] = useState<number>(() => {
    try {
      return Number(localStorage.getItem('playmint_sessions') || '0');
    } catch {
      return 0;
    }
  });
  const [cookieAccepted, setCookieAccepted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('playmint_cookie_ok') === '1';
    } catch {
      return false;
    }
  });

  const t = UI_TEXT[lang];

  const toggleLang = () => {
    sound.tap();
    const next: Lang = lang === 'en' ? 'bn' : 'en';
    setLang(next);
    try {
      localStorage.setItem('playmint_lang', next);
    } catch {
      // Ignore
    }
  };

  const toggleSound = () => {
    const next = !muted;
    sound.setMuted(next);
    setMuted(next);
    if (!next) sound.tap();
  };

  const handleSessionComplete = useCallback((earnedXp: number) => {
    setXp((prev) => {
      const next = prev + earnedXp;
      try {
        localStorage.setItem('playmint_xp', String(next));
      } catch {
        // Ignore
      }
      return next;
    });
    setSessions((prev) => {
      const next = prev + 1;
      try {
        localStorage.setItem('playmint_sessions', String(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const navigateTo = (nextView: ViewRoute) => {
    sound.tap();
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDailyMix = () => {
    const options: ViewRoute[] = [
      { type: 'game', gameId: '2048' },
      { type: 'game', gameId: 'memory' },
      { type: 'game', gameId: 'wordguess' },
      { type: 'game', gameId: 'reflex' },
      { type: 'quizzes', deckId: QUIZ_DECKS[Math.floor(Math.random() * QUIZ_DECKS.length)].id },
    ];
    navigateTo(options[Math.floor(Math.random() * options.length)]);
  };

  const acceptCookies = () => {
    sound.tap();
    setCookieAccepted(true);
    try {
      localStorage.setItem('playmint_cookie_ok', '1');
    } catch {
      // Ignore
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20 md:pb-10">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-12 md:h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Single-element wordmark */}
          <button
            type="button"
            onClick={() => navigateTo({ type: 'home' })}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded"
          >
            {t.brand}
          </button>

          {/* Zone 2: 4 single-line nav links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => navigateTo({ type: 'games-hub' })}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                view.type === 'games-hub' || view.type === 'game' ? 'text-emerald-700 font-semibold' : ''
              }`}
            >
              {t.navGames}
            </button>
            <button
              type="button"
              onClick={() => navigateTo({ type: 'quizzes' })}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                view.type === 'quizzes' ? 'text-emerald-700 font-semibold' : ''
              }`}
            >
              {t.navQuizzes}
            </button>
            <button
              type="button"
              onClick={() => navigateTo({ type: 'leaderboard' })}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                view.type === 'leaderboard' ? 'text-emerald-700 font-semibold' : ''
              }`}
            >
              {t.navLeaderboard}
            </button>
            <button
              type="button"
              onClick={() => navigateTo({ type: 'legal', tab: 'adsense' })}
              className={`hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 ${
                view.type === 'legal' ? 'text-emerald-700 font-semibold' : ''
              }`}
            >
              {t.navLegal}
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDailyMix}
              className="inline-flex min-h-[38px] md:min-h-[40px] items-center justify-center rounded-xl bg-emerald-600 px-3.5 md:px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
            >
              {t.dailyMix}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6">
        {/* Compact Workspace Utility Strip (XP, Sound, Language) */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5">
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span>
              {t.xpLabel}:{' '}
              <strong className="font-mono font-semibold tabular-nums text-emerald-700">
                {xp.toLocaleString()}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              /
            </span>
            <span>
              {t.gamesPlayedLabel}:{' '}
              <strong className="font-mono font-semibold tabular-nums text-slate-900">{sessions}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={muted ? 'Unmute game audio' : 'Mute game audio'}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              {muted ? (
                <VolumeX className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              )}
              <span>{muted ? t.soundOff : t.soundOn}</span>
            </button>

            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap shrink-0"
            >
              <Globe className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              <span>{lang === 'en' ? 'বাংলা' : 'English'}</span>
            </button>
          </div>
        </div>

        {/* Back to Hub Breadcrumb when inside subviews */}
        {view.type !== 'home' && (
          <div className="mb-4">
            <button
              type="button"
              onClick={() => navigateTo({ type: 'home' })}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-emerald-700 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t.backHome}</span>
            </button>
          </div>
        )}

        {/* HOME VIEW */}
        {view.type === 'home' && (
          <div className="space-y-8">
            {/* Hero 2-Column Split */}
            <section className="grid items-stretch gap-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 lg:grid-cols-12">
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-xs font-medium text-emerald-700">{t.trustLine}</p>
                <h1 className="mt-2.5 text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                  {t.heroTitle}
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                  {t.heroSubtitle}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigateTo({ type: 'game', gameId: '2048' })}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 whitespace-nowrap shrink-0"
                  >
                    {t.heroPrimaryCta}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo({ type: 'quizzes' })}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
                  >
                    {t.heroSecondaryCta}
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 lg:col-span-6">
                <ResilientImage
                  src="/src/assets/images/hero_arcade_banner_1795706696892.jpg"
                  alt="PlayMint puzzle tiles and quiz cards flat-lay"
                  className="h-56 w-full object-cover sm:h-72 lg:h-full"
                />
              </div>
            </section>

            {/* Ad Slot 1: Responsive Leaderboard Banner */}
            <AdSlot
              slotId="playmint-top-leaderboard"
              variant="leaderboard"
              lang={lang}
              onOpenCompliance={() => navigateTo({ type: 'legal', tab: 'adsense' })}
            />

            {/* Featured Games Grid */}
            <section id="games-section">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                    {t.sectionGamesTitle}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">{t.sectionGamesDesc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo({ type: 'leaderboard' })}
                  className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline underline-offset-4"
                >
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                  <span>{t.navLeaderboard}</span>
                </button>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {GAMES_CATALOG.map((game) => (
                  <article
                    key={game.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    <div>
                      <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-slate-100">
                        <ResilientImage
                          src={game.image}
                          alt={game.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="p-4">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-medium text-emerald-700">{game.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{game.duration}</span>
                        </div>
                        <h3 className="mt-1 text-base font-bold text-slate-900">
                          {lang === 'bn' ? game.titleBn : game.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {game.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 pb-4">
                      <button
                        type="button"
                        onClick={() => navigateTo({ type: 'game', gameId: game.id })}
                        className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white transition-colors hover:bg-emerald-600"
                      >
                        {t.playNow}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Ad Slot 2: In-Feed Native Banner between Games and Quizzes */}
            <AdSlot
              slotId="playmint-infeed-mid"
              variant="infeed"
              lang={lang}
              onOpenCompliance={() => navigateTo({ type: 'legal', tab: 'adsense' })}
            />

            {/* Interactive Quizzes Section */}
            <section id="quizzes-section">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                  {t.sectionQuizzesTitle}
                </h2>
                <p className="mt-1 text-sm text-slate-600">{t.sectionQuizzesDesc}</p>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {QUIZ_DECKS.map((deck) => (
                  <article
                    key={deck.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-emerald-700">{deck.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{deck.questions.length} Questions</span>
                        <span aria-hidden="true">·</span>
                        <span>{deck.estimatedMinutes} min</span>
                      </div>
                      <h3 className="mt-1.5 text-lg font-bold text-slate-900">
                        {lang === 'bn' ? deck.titleBn : deck.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {deck.description}
                      </p>
                    </div>

                    <div className="mt-4">
                      <button
                        type="button"
                        onClick={() => navigateTo({ type: 'quizzes', deckId: deck.id })}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-emerald-600 bg-emerald-50 px-4 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-600 hover:text-white"
                      >
                        {t.startQuiz}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Inline Cookie & Privacy Notice (Zero Floating Sticky Bloat) */}
            {!cookieAccepted && (
              <section
                aria-label="Privacy and cookie disclosure"
                className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <p className="text-xs leading-relaxed text-slate-600">{t.cookieNotice}</p>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigateTo({ type: 'legal', tab: 'privacy' })}
                    className="min-h-[40px] rounded-xl px-3 text-xs font-semibold text-slate-600 hover:bg-slate-100 whitespace-nowrap"
                  >
                    {t.cookieLearnMore}
                  </button>
                  <button
                    type="button"
                    onClick={acceptCookies}
                    className="min-h-[40px] rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                  >
                    {t.cookieAccept}
                  </button>
                </div>
              </section>
            )}
          </div>
        )}

        {/* GAMES HUB VIEW */}
        {view.type === 'games-hub' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{t.sectionGamesTitle}</h1>
              <p className="mt-1 text-sm text-slate-600">{t.sectionGamesDesc}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {GAMES_CATALOG.map((game) => (
                <div
                  key={game.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white sm:flex-row"
                >
                  <div className="sm:w-44 shrink-0 bg-slate-100">
                    <ResilientImage
                      src={game.image}
                      alt={game.title}
                      className="h-40 w-full object-cover sm:h-full"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <p className="text-xs text-slate-500">
                        <span className="font-medium text-emerald-700">{game.category}</span> · {game.duration}
                      </p>
                      <h2 className="mt-1 text-lg font-bold text-slate-900">
                        {lang === 'bn' ? game.titleBn : game.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{game.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateTo({ type: 'game', gameId: game.id })}
                      className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      {t.playNow}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ACTIVE GAME PLAYGROUND */}
        {view.type === 'game' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {GAMES_CATALOG.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => navigateTo({ type: 'game', gameId: g.id })}
                  className={`min-h-[40px] rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    view.gameId === g.id
                      ? 'bg-emerald-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {lang === 'bn' ? g.titleBn : g.title}
                </button>
              ))}
            </div>

            <Suspense fallback={<PanelLoader />}>
              {view.gameId === '2048' && (
                <Game2048 lang={lang} onSessionComplete={handleSessionComplete} />
              )}
              {view.gameId === 'memory' && (
                <MemoryMatchGame lang={lang} onSessionComplete={handleSessionComplete} />
              )}
              {view.gameId === 'wordguess' && (
                <WordGuessGame lang={lang} onSessionComplete={handleSessionComplete} />
              )}
              {view.gameId === 'reflex' && (
                <ReflexSprintGame lang={lang} onSessionComplete={handleSessionComplete} />
              )}
            </Suspense>

            {/* Ad Slot cleanly separated below the game board */}
            <AdSlot
              slotId="playmint-post-game"
              variant="post-round"
              lang={lang}
              onOpenCompliance={() => navigateTo({ type: 'legal', tab: 'adsense' })}
            />
          </div>
        )}

        {/* QUIZZES VIEW */}
        {view.type === 'quizzes' && (
          <div className="space-y-6">
            <Suspense fallback={<PanelLoader />}>
              <QuizPlayer
                initialDeckId={view.deckId}
                lang={lang}
                onSessionComplete={handleSessionComplete}
              />
            </Suspense>

            <AdSlot
              slotId="playmint-post-quiz"
              variant="post-round"
              lang={lang}
              onOpenCompliance={() => navigateTo({ type: 'legal', tab: 'adsense' })}
            />
          </div>
        )}

        {/* LEADERBOARD VIEW */}
        {view.type === 'leaderboard' && (
          <Suspense fallback={<PanelLoader />}>
            <LeaderboardView
              lang={lang}
              onStartPlaying={() => navigateTo({ type: 'game', gameId: '2048' })}
            />
          </Suspense>
        )}

        {/* LEGAL & ADSENSE VIEW */}
        {view.type === 'legal' && (
          <Suspense fallback={<PanelLoader />}>
            <LegalHub lang={lang} initialTab={view.tab} />
          </Suspense>
        )}
      </main>

      {/* Quiet Editorial Footer (Required Legal Links for AdSense Approval) */}
      <footer className="mx-auto mt-12 max-w-6xl border-t border-slate-200 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-sm font-bold text-slate-900">PlayMint</p>
            <p className="mt-0.5 text-xs text-slate-500">
              Free mobile puzzle games and educational trivia · © 2026 PlayMint
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
            <button
              type="button"
              onClick={() => navigateTo({ type: 'legal', tab: 'privacy' })}
              className="hover:text-emerald-700 hover:underline underline-offset-4"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => navigateTo({ type: 'legal', tab: 'terms' })}
              className="hover:text-emerald-700 hover:underline underline-offset-4"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => navigateTo({ type: 'legal', tab: 'about' })}
              className="hover:text-emerald-700 hover:underline underline-offset-4"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => navigateTo({ type: 'legal', tab: 'contact' })}
              className="hover:text-emerald-700 hover:underline underline-offset-4"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => navigateTo({ type: 'legal', tab: 'adsense' })}
              className="hover:text-emerald-700 hover:underline underline-offset-4"
            >
              AdSense Setup
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Thumb-Zone Bottom Tab Bar (56px height + 48px header = 104px <= 15% cap) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden pb-safe"
      >
        <div className="grid h-14 grid-cols-4 items-center">
          <button
            type="button"
            onClick={() => navigateTo({ type: 'home' })}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 ${
              view.type === 'home' ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            <Home className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-semibold tracking-tight">{t.mobileNavHome}</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo({ type: 'games-hub' })}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 ${
              view.type === 'games-hub' || view.type === 'game' ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            <LayoutGrid className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-semibold tracking-tight">{t.mobileNavGames}</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo({ type: 'quizzes' })}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 ${
              view.type === 'quizzes' ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            <BookOpen className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-semibold tracking-tight">{t.mobileNavQuizzes}</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo({ type: 'legal', tab: 'adsense' })}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 ${
              view.type === 'legal' ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            <Scale className="h-5 w-5" aria-hidden="true" />
            <span className="text-[10px] font-semibold tracking-tight">{t.mobileNavMore}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
