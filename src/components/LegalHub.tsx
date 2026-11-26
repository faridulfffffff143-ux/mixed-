import { useState, useEffect, type FormEvent } from 'react';
import { CheckCircle2, FileText, Lock, Mail, ShieldCheck } from 'lucide-react';
import { type Lang } from '../utils/i18n';

interface LegalHubProps {
  lang: Lang;
  initialTab?: 'adsense' | 'privacy' | 'terms' | 'about' | 'contact';
}

interface PublisherStatus {
  adsTxtReady: boolean;
  clientConfigured: boolean;
  publisherPrefix: string | null;
}

export function LegalHub({ lang, initialTab = 'adsense' }: LegalHubProps) {
  const [tab, setTab] = useState<'adsense' | 'privacy' | 'terms' | 'about' | 'contact'>(initialTab);
  const [pubStatus, setPubStatus] = useState<PublisherStatus | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Feedback');
  const [message, setMessage] = useState('');
  const [submitState, setSubmitState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [submitInfo, setSubmitInfo] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    fetch('/api/publisher-status')
      .then((r) => r.json())
      .then((d) => setPubStatus(d))
      .catch(() => {});
  }, []);

  async function handleContactSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitState('sending');
    setSubmitInfo('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, topic, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitState('error');
        setSubmitInfo(data.error || 'Unable to submit message.');
        return;
      }
      setSubmitState('sent');
      setSubmitInfo(`Reference ${data.referenceId}: ${data.message}`);
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setSubmitState('error');
      setSubmitInfo('Network error. Please try again.');
    }
  }

  const tabs: Array<{ id: typeof tab; label: string }> = [
    { id: 'adsense', label: lang === 'bn' ? 'AdSense ও নীতিমালা' : 'AdSense & Security' },
    { id: 'privacy', label: lang === 'bn' ? 'প্রাইভেসি পলিসি' : 'Privacy Policy' },
    { id: 'terms', label: lang === 'bn' ? 'শর্তাবলী' : 'Terms of Service' },
    { id: 'about', label: lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About PlayMint' },
    { id: 'contact', label: lang === 'bn' ? 'যোগাযোগ' : 'Contact Us' },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
      <div className="flex gap-1.5 overflow-x-auto pb-2 no-scrollbar border-b border-slate-200">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-[42px] rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              tab === item.id
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'adsense' && (
        <div className="mt-6 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {lang === 'bn'
                ? 'বৈধ AdSense আয়ের নিয়ম ও সিস্টেম স্ট্যাটাস'
                : 'Legal Ad Monetization & Security Architecture'}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {lang === 'bn'
                ? 'Google AdSense থেকে বৈধ ও নিরাপদভাবে আয় করার জন্য ওয়েবসাইটে কোনো জোরপূর্বক বিজ্ঞাপন ক্লিক বা প্রতারণামূলক বাটন রাখা যাবে না। PlayMint সম্পূর্ণ নীতিমালা মেনে তৈরি করা হয়েছে।'
                : 'Sustainable ad revenue relies on genuine visitor engagement, original playable content, and strict adherence to Google Publisher Policies.'}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Policy-Safe Layout</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Every ad container is clearly labeled &ldquo;Advertisement&rdquo; with generous spacing away from interactive game buttons.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>ads.txt &amp; SEO Ready</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Server routes <code className="font-mono">/ads.txt</code>, <code className="font-mono">/robots.txt</code>, and{' '}
                <code className="font-mono">/sitemap.xml</code> are live.{' '}
                {pubStatus?.adsTxtReady
                  ? `Configured (${pubStatus.publisherPrefix}).`
                  : 'Add ADSENSE_PUBLISHER_ID to activate live ads.txt.'}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Hardened Backend</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Strict Content Security Policy, HTTP nosniff headers, rate-limited APIs, and input validation protect visitors and server integrity.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            <h3 className="font-bold text-slate-900">
              {lang === 'bn' ? 'AdSense চালু করার ৩টি ধাপ:' : '3 Steps to Connect Your Google AdSense Account'}
            </h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              <li>
                Deploy PlayMint on your custom domain (HTTPS enabled) and submit your site inside Google AdSense.
              </li>
              <li>
                Set <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs border border-slate-200">ADSENSE_PUBLISHER_ID</code> and{' '}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono text-xs border border-slate-200">VITE_ADSENSE_CLIENT_ID</code> in your server environment variables (e.g.{' '}
                <code className="font-mono text-xs">ca-pub-1234567890123456</code>).
              </li>
              <li>
                Update the <code className="font-mono text-xs">slotId</code> props in <code className="font-mono text-xs">AdSlot</code> with your approved AdSense unit IDs. Never ask users to click ads.
              </li>
            </ol>
          </div>
        </div>
      )}

      {tab === 'privacy' && (
        <article className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600">
          <h2 className="text-xl font-bold text-slate-900">Privacy Policy</h2>
          <p className="text-xs text-slate-500">Effective Date: November 26, 2026</p>
          <p>
            PlayMint respects your privacy. You can play all puzzle games and educational quizzes without creating an account or sharing personal contact details.
          </p>
          <h3 className="font-bold text-slate-900">1. Local Browser Storage</h3>
          <p>
            We store your game preferences (sound mute state, language selection, local high scores, and optional nickname) solely inside your browser&apos;s <code className="font-mono text-xs">localStorage</code>.
          </p>
          <h3 className="font-bold text-slate-900">2. Advertising &amp; Google AdSense</h3>
          <p>
            When Google AdSense is enabled on this domain, third-party vendors including Google use cookies to serve ads based on prior visits to this or other websites. You may opt out of personalized advertising by visiting{' '}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-emerald-700 underline"
            >
              Google Ads Settings
            </a>
            .
          </p>
          <h3 className="font-bold text-slate-900">3. Leaderboard &amp; Contact Information</h3>
          <p>
            If you voluntarily submit a nickname to the public leaderboard or send a support inquiry via our Contact form, we process only the text you explicitly provide. We never sell or rent user data.
          </p>
        </article>
      )}

      {tab === 'terms' && (
        <article className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600">
          <h2 className="text-xl font-bold text-slate-900">Terms of Service</h2>
          <p className="text-xs text-slate-500">Last Updated: November 26, 2026</p>
          <p>
            By accessing PlayMint, you agree to use our games, quizzes, and community features solely for lawful, personal entertainment and educational enjoyment.
          </p>
          <h3 className="font-bold text-slate-900">1. Free Entertainment Only</h3>
          <p>
            All games and quizzes on PlayMint are 100% free to play. PlayMint does not offer real-money gambling, cash prizes, paid rewards for clicking advertisements, or wagering of any kind.
          </p>
          <h3 className="font-bold text-slate-900">2. Fair Play &amp; Security</h3>
          <p>
            Automated bots, score tampering, spamming API endpoints, or attempting to bypass rate limits are prohibited and will be blocked automatically.
          </p>
          <h3 className="font-bold text-slate-900">3. Intellectual Property</h3>
          <p>
            All curated quiz questions, explanations, custom game mechanics, and visual branding belong to PlayMint.
          </p>
        </article>
      )}

      {tab === 'about' && (
        <article className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600">
          <h2 className="text-xl font-bold text-slate-900">About PlayMint</h2>
          <p>
            PlayMint is a mobile-first casual puzzle and trivia web destination crafted for fast loading, clean readability, and safe everyday play on smartphones and desktops.
          </p>
          <p>
            Every mini-game is engineered with responsive touch targets, zero invasive popups, and synthesized Web Audio feedback so visitors enjoy smooth gameplay even on slower mobile connections.
          </p>
          <p>
            Our curated quiz library pairs quick 10-question rounds with concise educational explanations across science, world geography, mathematics, and South Asian heritage.
          </p>
        </article>
      )}

      {tab === 'contact' && (
        <div className="mt-6 max-w-lg">
          <div className="flex items-center gap-2">
            <Mail className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h2 className="text-xl font-bold text-slate-900">Contact PlayMint Support</h2>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Questions about our games, privacy policy, or partnership inquiries? Send us a note below.
          </p>

          {submitState === 'sent' ? (
            <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                <span>Message Received</span>
              </div>
              <p className="mt-1 text-xs">{submitInfo}</p>
              <button
                type="button"
                onClick={() => setSubmitState('idle')}
                className="mt-3 text-xs font-semibold text-emerald-700 underline"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700" htmlFor="contact-name">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700" htmlFor="contact-email">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700" htmlFor="contact-topic">
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                >
                  <option value="General Feedback">General Feedback</option>
                  <option value="Bug Report">Bug Report</option>
                  <option value="Privacy & Data Request">Privacy &amp; Data Request</option>
                  <option value="Advertising Inquiry">Advertising Inquiry</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700" htmlFor="contact-msg">
                  Message
                </label>
                <textarea
                  id="contact-msg"
                  required
                  minLength={10}
                  maxLength={1000}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                />
              </div>

              {submitState === 'error' && submitInfo && (
                <p className="text-xs font-medium text-rose-600">{submitInfo}</p>
              )}

              <button
                type="submit"
                disabled={submitState === 'sending'}
                className="inline-flex min-h-[46px] items-center justify-center rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitState === 'sending' ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
