import { useEffect, useRef } from 'react';
import { ShieldCheck } from 'lucide-react';
import { UI_TEXT, type Lang } from '../utils/i18n';

interface AdSlotProps {
  slotId: string;
  variant: 'leaderboard' | 'infeed' | 'post-round';
  lang: Lang;
  onOpenCompliance?: () => void;
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
    __playmintAdsenseLoaded?: boolean;
  }
}

export function AdSlot({ slotId, variant, lang, onOpenCompliance }: AdSlotProps) {
  const insRef = useRef<HTMLModElement | null>(null);
  const clientId = import.meta.env.VITE_ADSENSE_CLIENT_ID as string | undefined;
  const isConfigured = Boolean(clientId && /^ca-pub-\d{10,20}$/.test(clientId.trim()));
  const t = UI_TEXT[lang];

  useEffect(() => {
    if (!isConfigured || !clientId) return;

    if (!window.__playmintAdsenseLoaded) {
      const existing = document.querySelector('script[data-playmint-adsense="true"]');
      if (!existing) {
        const script = document.createElement('script');
        script.async = true;
        script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId.trim())}`;
        script.crossOrigin = 'anonymous';
        script.setAttribute('data-playmint-adsense', 'true');
        document.head.appendChild(script);
      }
      window.__playmintAdsenseLoaded = true;
    }

    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // Ad blockers or preview sandboxes may block adsbygoogle; keep layout stable
    }
  }, [isConfigured, clientId, slotId]);

  const heightClass =
    variant === 'leaderboard'
      ? 'min-h-[92px] sm:min-h-[100px]'
      : variant === 'infeed'
        ? 'min-h-[112px]'
        : 'min-h-[108px]';

  const slotLabel =
    variant === 'leaderboard'
      ? 'Responsive Banner (320×100 / 728×90)'
      : variant === 'infeed'
        ? 'In-Feed Native Display Slot'
        : 'Post-Round Summary Banner';

  return (
    <aside
      aria-label={t.advertisement}
      className="my-6 w-full"
    >
      <div className="mx-auto rounded-2xl border border-slate-200 bg-slate-100/80 px-4 py-3">
        <div className="mb-2 flex items-center justify-between gap-3 text-[11px] font-medium text-slate-500">
          <span className="tracking-wide uppercase">{t.advertisement}</span>
          {onOpenCompliance && (
            <button
              type="button"
              onClick={onOpenCompliance}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-emerald-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded px-1"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ad Policy</span>
            </button>
          )}
        </div>

        {isConfigured && clientId ? (
          <div className={`flex items-center justify-center overflow-hidden rounded-xl bg-white ${heightClass}`}>
            <ins
              ref={insRef}
              className="adsbygoogle block w-full"
              style={{ display: 'block' }}
              data-ad-client={clientId.trim()}
              data-ad-slot={slotId}
              data-ad-format="auto"
              data-full-width-responsive="true"
            />
          </div>
        ) : (
          <div
            className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/90 px-4 py-4 text-center ${heightClass}`}
          >
            <p className="text-xs font-semibold text-slate-700">{slotLabel}</p>
            <p className="mt-1 max-w-md text-[11px] leading-relaxed text-slate-500">
              {t.adPreviewNote}
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-700">{t.adComplianceNote}</p>
          </div>
        )}
      </div>
    </aside>
  );
}
