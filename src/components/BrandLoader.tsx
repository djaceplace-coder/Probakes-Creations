import { useEffect } from 'react';
import { BRAND_ASSETS } from '../data/cakes';

const MIN_DISPLAY_MS = 1350;
const HARD_CAP_MS = 1950;
const FADE_OUT_MS = 380;

/**
 * Coordinates the single pre-React #pb-boot-loader rendered in index.html so
 * users see the sharp pulsing purple-shimmer wordmark from pixel 1 with zero
 * flash of raw HTML and zero double-loader handoff.
 */
export default function BrandLoader() {
  useEffect(() => {
    const bootLoader = document.getElementById('pb-boot-loader');
    if (!bootLoader) return;

    // Warm-decode the hero cake right away behind the active boot loader
    const preloadHero = new Image();
    preloadHero.decoding = 'async';
    preloadHero.src = BRAND_ASSETS.heroCake;

    let exitTimer: number | undefined;
    let removeTimer: number | undefined;
    let dismissed = false;

    const fadeAndRemove = () => {
      if (dismissed) return;
      dismissed = true;
      bootLoader.classList.add('pb-exit');
      removeTimer = window.setTimeout(() => {
        bootLoader.remove();
      }, FADE_OUT_MS);
    };

    const scheduleExit = () => {
      if (dismissed) return;
      const elapsed = performance.now();
      const wait = Math.max(0, MIN_DISPLAY_MS - elapsed);
      exitTimer = window.setTimeout(fadeAndRemove, wait);
    };

    if (document.readyState === 'complete') {
      scheduleExit();
    } else {
      window.addEventListener('load', scheduleExit, { once: true });
    }

    // Strict cap from page navigation start so total duration stays well under 3s
    const remainingCap = Math.max(0, HARD_CAP_MS - performance.now());
    const capTimer = window.setTimeout(fadeAndRemove, remainingCap);

    return () => {
      window.removeEventListener('load', scheduleExit);
      window.clearTimeout(exitTimer);
      window.clearTimeout(removeTimer);
      window.clearTimeout(capTimer);
    };
  }, []);

  return null;
}
