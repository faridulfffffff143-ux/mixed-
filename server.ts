import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Allowed games & quiz categories for strict score validation
const VALID_CATEGORIES = new Set([
  '2048',
  'memory',
  'reflex',
  'wordguess',
  'quiz-gk',
  'quiz-science',
  'quiz-math',
  'quiz-heritage',
]);

const MAX_SCORE_BY_CATEGORY: Record<string, number> = {
  '2048': 200000,
  memory: 15000,
  reflex: 25000,
  wordguess: 5000,
  'quiz-gk': 5000,
  'quiz-science': 5000,
  'quiz-math': 5000,
  'quiz-heritage': 5000,
};

interface ScoreEntry {
  id: string;
  nickname: string;
  category: string;
  score: number;
  createdAt: string;
}

interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}

// Confined local persistence directory for scores
const DATA_DIR = path.resolve(__dirname, '.data');
const SCORES_FILE = path.resolve(DATA_DIR, 'scores.json');

function readPersistedScores(): ScoreEntry[] {
  try {
    if (!SCORES_FILE.startsWith(DATA_DIR + path.sep)) {
      return [];
    }
    if (!fs.existsSync(SCORES_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(SCORES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writePersistedScores(entries: ScoreEntry[]): void {
  try {
    if (!SCORES_FILE.startsWith(DATA_DIR + path.sep)) {
      return;
    }
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const tempFile = path.resolve(DATA_DIR, 'scores.tmp.json');
    if (!tempFile.startsWith(DATA_DIR + path.sep)) {
      return;
    }
    fs.writeFileSync(tempFile, JSON.stringify(entries.slice(0, 200), null, 2), 'utf8');
    fs.renameSync(tempFile, SCORES_FILE);
  } catch {
    // Keep memory store operational even if filesystem is read-only
  }
}

let scoresStore: ScoreEntry[] = readPersistedScores();
const contactInbox: ContactSubmission[] = [];

// Sliding-window rate limiter (per IP, auto-pruned)
const rateLimitBuckets = new Map<string, number[]>();

function createRateLimiter(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const recent = (rateLimitBuckets.get(ip) || []).filter((ts) => now - ts < windowMs);

    if (recent.length >= maxRequests) {
      res.status(429).json({
        error: 'Too many requests. Please wait a moment before trying again.',
      });
      return;
    }

    recent.push(now);
    rateLimitBuckets.set(ip, recent);

    if (rateLimitBuckets.size > 2000) {
      for (const [key, timestamps] of rateLimitBuckets.entries()) {
        if (timestamps.every((ts) => now - ts >= windowMs)) {
          rateLimitBuckets.delete(key);
        }
      }
    }

    next();
  };
}

function sanitizePlainText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

function normalizePublisherId(raw: string | undefined): string {
  if (!raw) return '';
  const cleaned = raw.trim();
  // Match ca-pub-XXXXXXXXXXXXXXXX or pub-XXXXXXXXXXXXXXXX
  const match = cleaned.match(/^(?:ca-)?(pub-\d{10,20})$/);
  return match ? match[1] : '';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Hardened HTTP security headers
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');

    // Allow Google Fonts and Google AdSense scripts cleanly while blocking untrusted origins
    const cspDirectives = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://pagead2.googlesyndication.com https://partner.googleadservices.com https://tpc.googlesyndication.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net",
      "connect-src 'self' https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net ws: wss:",
      "frame-src 'self' https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com",
      "object-src 'none'",
      "base-uri 'self'",
    ];
    res.setHeader('Content-Security-Policy', cspDirectives.join('; '));
    next();
  });

  app.use(express.json({ limit: '16kb' }));

  const apiReadLimiter = createRateLimiter(120, 60_000);
  const apiWriteLimiter = createRateLimiter(20, 60_000);

  // Health endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'PlayMint', timestamp: new Date().toISOString() });
  });

  // Public AdSense readiness status (exposes no secrets)
  app.get('/api/publisher-status', (_req: Request, res: Response) => {
    const pubId = normalizePublisherId(
      process.env.ADSENSE_PUBLISHER_ID || process.env.VITE_ADSENSE_CLIENT_ID
    );
    res.json({
      adsTxtReady: Boolean(pubId),
      clientConfigured: Boolean(process.env.VITE_ADSENSE_CLIENT_ID),
      publisherPrefix: pubId ? `ca-${pubId.slice(0, 8)}...` : null,
    });
  });

  // Leaderboard GET
  app.get('/api/leaderboard', apiReadLimiter, (req: Request, res: Response) => {
    const category = sanitizePlainText(req.query.category, 32);
    const filtered = category && VALID_CATEGORIES.has(category)
      ? scoresStore.filter((item) => item.category === category)
      : scoresStore;

    const sorted = [...filtered]
      .sort((a, b) => b.score - a.score)
      .slice(0, 30);

    res.json({ entries: sorted });
  });

  // Leaderboard POST
  app.post('/api/scores', apiWriteLimiter, (req: Request, res: Response) => {
    const nickname = sanitizePlainText(req.body?.nickname, 20);
    const category = sanitizePlainText(req.body?.category, 32);
    const rawScore = Number(req.body?.score);

    if (!nickname || nickname.length < 2) {
      res.status(400).json({ error: 'Nickname must be between 2 and 20 characters.' });
      return;
    }

    if (!VALID_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Invalid game or quiz category.' });
      return;
    }

    const maxAllowed = MAX_SCORE_BY_CATEGORY[category] ?? 50000;
    if (!Number.isInteger(rawScore) || rawScore < 0 || rawScore > maxAllowed) {
      res.status(400).json({ error: 'Score value is outside valid range.' });
      return;
    }

    const entry: ScoreEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      nickname,
      category,
      score: rawScore,
      createdAt: new Date().toISOString(),
    };

    scoresStore.push(entry);
    scoresStore.sort((a, b) => b.score - a.score);
    scoresStore = scoresStore.slice(0, 200);
    writePersistedScores(scoresStore);

    res.status(201).json({ entry });
  });

  // Contact form submission (required for AdSense trust & user support)
  app.post('/api/contact', apiWriteLimiter, (req: Request, res: Response) => {
    const name = sanitizePlainText(req.body?.name, 60);
    const email = sanitizePlainText(req.body?.email, 120);
    const topic = sanitizePlainText(req.body?.topic, 40) || 'General';
    const message = sanitizePlainText(req.body?.message, 1000);

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (name.length < 2) {
      res.status(400).json({ error: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (message.length < 10) {
      res.status(400).json({ error: 'Message must be at least 10 characters long.' });
      return;
    }

    const submission: ContactSubmission = {
      id: `msg-${Date.now()}`,
      name,
      email,
      topic,
      message,
      createdAt: new Date().toISOString(),
    };
    contactInbox.unshift(submission);
    if (contactInbox.length > 100) {
      contactInbox.length = 100;
    }

    res.status(201).json({
      ok: true,
      referenceId: submission.id,
      message: 'Thank you for reaching out. Your inquiry has been logged.',
    });
  });

  // Google AdSense ads.txt route
  app.get('/ads.txt', (_req: Request, res: Response) => {
    const pubId = normalizePublisherId(
      process.env.ADSENSE_PUBLISHER_ID || process.env.VITE_ADSENSE_CLIENT_ID
    );
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    if (pubId) {
      res.send(`google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`);
    } else {
      res.send(
        '# PlayMint ads.txt\n# Set ADSENSE_PUBLISHER_ID=ca-pub-XXXXXXXXXXXXXXXX in your environment to activate live AdSense authorization.\n'
      );
    }
  });

  // Search Engine robots.txt
  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
      ? process.env.APP_URL.replace(/\/$/, '')
      : `${req.protocol}://${req.get('host')}`;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  // Search Engine sitemap.xml
  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
      ? process.env.APP_URL.replace(/\/$/, '')
      : `${req.protocol}://${req.get('host')}`;
    const today = new Date().toISOString().split('T')[0];
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`);
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '7d',
        etag: true,
        index: false,
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PlayMint server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start PlayMint server:', err);
  process.exit(1);
});
