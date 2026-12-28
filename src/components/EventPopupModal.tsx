import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import SafeImage from './SafeImage';
import { useCatalog } from '../context/CatalogContext';

export default function EventPopupModal() {
  const { siteConfig } = useCatalog();
  const [open, setOpen] = useState(false);

  const title = siteConfig.eventPopupTitle?.trim() || '';
  const body = siteConfig.eventPopupBody?.trim() || '';
  const eyebrow = siteConfig.eventPopupEyebrow?.trim() || '';
  const image = siteConfig.eventPopupImage?.trim() || '';
  const ctaLabel = siteConfig.eventPopupCtaLabel?.trim() || '';
  const ctaLink = siteConfig.eventPopupCtaLink?.trim() || '';
  const popupKey = `probakes_event_popup_${title}_${body.slice(0, 40)}`;

  useEffect(() => {
    if (!siteConfig.eventPopupEnabled || !title) {
      setOpen(false);
      return;
    }

    try {
      if (sessionStorage.getItem(popupKey) === 'dismissed') {
        return;
      }
    } catch {
      // continue showing if storage blocked
    }

    const timer = window.setTimeout(() => {
      setOpen(true);
    }, 900);

    return () => window.clearTimeout(timer);
  }, [siteConfig.eventPopupEnabled, title, popupKey]);

  const handleClose = () => {
    setOpen(false);
    try {
      sessionStorage.setItem(popupKey, 'dismissed');
    } catch {
      // ignore storage errors
    }
  };

  if (!siteConfig.eventPopupEnabled || !title) {
    return null;
  }

  const isInternal = ctaLink.startsWith('/');
  const isExternal = ctaLink.startsWith('https://');

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[65] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-popup-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-royal-deep/60 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 w-full max-w-lg rounded-3xl bg-white border border-plum-border shadow-2xl overflow-hidden"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close event announcement"
              className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-white/95 border border-plum-border text-royal-deep flex items-center justify-center hover:bg-orchid transition-colors shadow-sm"
            >
              <X className="w-4 h-4" />
            </button>

            {image && (
              <div className="aspect-[16/9] bg-orchid overflow-hidden">
                <SafeImage src={image} alt={title} className="w-full h-full object-cover" />
              </div>
            )}

            <div className="p-6 sm:p-7 space-y-4">
              {eyebrow && (
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-royal">
                  <Sparkles className="w-3.5 h-3.5 text-frosting-deep" />
                  {eyebrow}
                </p>
              )}

              <h2
                id="event-popup-title"
                className="font-display text-2xl sm:text-3xl font-bold text-royal-deep leading-tight"
              >
                {title}
              </h2>

              {body && (
                <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                  {body}
                </p>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-3">
                {ctaLabel && isInternal && (
                  <Link
                    to={ctaLink}
                    onClick={handleClose}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-royal text-white text-sm font-semibold hover:bg-royal-dark transition-colors"
                  >
                    {ctaLabel}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
                {ctaLabel && isExternal && (
                  <a
                    href={ctaLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleClose}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-royal text-white text-sm font-semibold hover:bg-royal-dark transition-colors"
                  >
                    {ctaLabel}
                    <ArrowRight className="w-4 h-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-3 rounded-xl border border-plum-border text-sm font-medium text-ink-muted hover:text-royal hover:bg-orchid/60 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
