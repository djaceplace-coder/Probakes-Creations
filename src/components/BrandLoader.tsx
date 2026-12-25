import { useEffect, useState } from 'react';
import { BRAND_ASSETS } from '../data/cakes';

const MIN_DISPLAY_MS = 1350;
const HARD_CAP_MS = 1950;
const FADE_OUT_MS = 380;

export default function BrandLoader() {
  const [phase, setPhase] = useState<'visible' | 'exiting' | 'done'>('visible');

  useEffect(() => {
    const startTime = performance.now();
    let exitTimer: number | undefined;
    let doneTimer: number | undefined;
    let dismissed = false;

    const triggerExit = () => {
      if (dismissed) return;
      dismissed = true;
      const elapsed = performance.now() - startTime;
      const wait = Math.max(0, MIN_DISPLAY_MS - elapsed);

      exitTimer = window.setTimeout(() => {
        setPhase('exiting');
        doneTimer = window.setTimeout(() => {
          setPhase('done');
        }, FADE_OUT_MS);
      }, wait);
    };

    // Start warm-decoding the hero visual and wordmark right away
    const preloadWordmark = new Image();
    preloadWordmark.src = BRAND_ASSETS.wordmarkLogo;

    const preloadHero = new Image();
    preloadHero.src = BRAND_ASSETS.heroCake;

    // Dismiss as soon as page assets finish loading (never shorter than MIN_DISPLAY_MS)
    if (document.readyState === 'complete') {
      triggerExit();
    } else {
      window.addEventListener('load', triggerExit, { once: true });
    }

    // Strict hard cap so the loader ALWAYS finishes well under 3 seconds
    const capTimer = window.setTimeout(() => {
      if (!dismissed) {
        dismissed = true;
        setPhase('exiting');
        doneTimer = window.setTimeout(() => {
          setPhase('done');
        }, FADE_OUT_MS);
      }
    }, HARD_CAP_MS);

    return () => {
      window.removeEventListener('load', triggerExit);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      window.clearTimeout(capTimer);
    };
  }, []);

  if (phase === 'done') return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Probakes Creations"
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-white transition-opacity duration-[380ms] ease-out ${
        phase === 'exiting' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Soft radial orchid wash behind the logo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(248,240,255,0.95)_0%,rgba(255,240,252,0.45)_38%,rgba(255,255,255,1)_72%)]"
      />

      {/* Crisp centered pulsing logo stage */}
      <div className="relative flex flex-col items-center justify-center px-6">
        {/* Expanding soft purple aura ring */}
        <div
          aria-hidden="true"
          className="pb-loader-ring absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full border-2 border-[#8A00C2]/25 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="pb-loader-ring pb-loader-ring-delay absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full border border-[#FF55F0]/30 pointer-events-none"
        />

        {/* Wordmark pulsating from in to out with silhouette-masked purple shimmer */}
        <div className="pb-loader-pulse relative w-56 sm:w-68 md:w-72 select-none">
          <img
            src={BRAND_ASSETS.wordmarkLogo}
            alt="Probakes Creations"
            decoding="sync"
            fetchPriority="high"
            className="w-full h-auto block object-contain"
          />
          {/* Purple & Frosting Pink shimmer strictly clipped to the exact wordmark logo shape */}
          <div
            aria-hidden="true"
            className="pb-loader-shimmer-mask pointer-events-none absolute inset-0"
            style={{
              WebkitMaskImage: `url(${BRAND_ASSETS.wordmarkLogo})`,
              maskImage: `url(${BRAND_ASSETS.wordmarkLogo})`,
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
            }}
          >
            <div className="pb-loader-shimmer-beam absolute inset-y-0 -left-1/2 w-[200%]" />
          </div>
        </div>
      </div>
    </div>
  );
}
