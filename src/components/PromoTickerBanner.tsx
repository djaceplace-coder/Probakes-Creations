import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Megaphone, X } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';

export default function PromoTickerBanner() {
  const { siteConfig } = useCatalog();
  const [dismissedText, setDismissedText] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem('probakes_promo_ticker_dismissed');
    } catch {
      return null;
    }
  });

  const text = siteConfig.promoTickerText?.trim() || '';
  if (!siteConfig.promoTickerEnabled || !text) {
    return null;
  }

  if (dismissedText === text) {
    return null;
  }

  const linkLabel = siteConfig.promoTickerLinkLabel?.trim() || '';
  const linkUrl = siteConfig.promoTickerLinkUrl?.trim() || '';
  const isExternal = linkUrl.startsWith('https://');
  const isInternal = linkUrl.startsWith('/');

  const handleDismiss = () => {
    setDismissedText(text);
    try {
      sessionStorage.setItem('probakes_promo_ticker_dismissed', text);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div
      role="region"
      aria-label="Promotion announcement"
      className="relative z-40 bg-royal-deep text-white border-b border-frosting/25 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center justify-center flex-1 min-w-0 gap-2.5 overflow-hidden">
          <Megaphone className="w-3.5 h-3.5 text-frosting shrink-0" />
          <div className="min-w-0 overflow-hidden">
            <p className="text-xs sm:text-[13px] font-medium text-white truncate sm:whitespace-normal sm:text-center">
              {text}
            </p>
          </div>
          {linkLabel && (isInternal || isExternal) && (
            isInternal ? (
              <Link
                to={linkUrl}
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-frosting text-royal-deep text-xs font-semibold hover:opacity-90 transition-opacity shrink-0 whitespace-nowrap"
              >
                {linkLabel}
                <ArrowRight className="w-3 h-3" />
              </Link>
            ) : (
              <a
                href={linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-frosting text-royal-deep text-xs font-semibold hover:opacity-90 transition-opacity shrink-0 whitespace-nowrap"
              >
                {linkLabel}
                <ArrowRight className="w-3 h-3" />
              </a>
            )
          )}
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss announcement"
          className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
