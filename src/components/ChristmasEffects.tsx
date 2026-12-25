import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Gift, Snowflake, Sparkles } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';

interface FlakeSpec {
  id: number;
  leftPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  driftPx: number;
  kind: 'snow' | 'sparkle';
  colorClass: string;
}

const COLORS = [
  'text-white/90 drop-shadow-[0_1px_2px_rgba(53,9,74,0.22)]',
  'text-[#FF55F0]/55',
  'text-[#F5C542]/70',
  'text-[#E8D5F7]/90',
];

export default function ChristmasEffects() {
  const { siteConfig } = useCatalog();
  const enabled = Boolean(siteConfig.christmasMode);

  // Deterministic particle layout so hydration/re-renders stay steady
  const flakes = useMemo<FlakeSpec[]>(() => {
    const count = 22;
    return Array.from({ length: count }, (_, idx) => {
      const seed = (idx * 37 + 13) % 100;
      const isSparkle = idx % 4 === 0;
      return {
        id: idx,
        leftPct: (idx * 4.55 + (seed % 7) * 0.4) % 98,
        sizePx: isSparkle ? 12 + (idx % 3) * 3 : 11 + (idx % 4) * 3,
        durationSec: 11 + (idx % 7) * 2.1,
        delaySec: -(idx * 1.4),
        driftPx: (idx % 2 === 0 ? 1 : -1) * (18 + (idx % 5) * 9),
        kind: isSparkle ? 'sparkle' : 'snow',
        colorClass: isSparkle ? COLORS[(idx % 2) + 1] : COLORS[idx % 2 === 0 ? 0 : 3],
      };
    });
  }, []);

  if (!enabled) return null;

  return (
    <>
      {/* Brand-curated Festive Ribbon */}
      <div
        role="region"
        aria-label="Seasonal holiday announcement"
        className="relative z-40 bg-gradient-to-r from-[#35094A] via-[#680094] to-[#8A00C2] text-white border-b border-[#F5C542]/40"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-center">
          <span className="inline-flex items-center gap-1.5 text-[#F5C542] font-semibold">
            <Gift className="w-4 h-4 shrink-0" />
            Season&apos;s Greetings from Probakes Creations
          </span>
          <span className="hidden sm:inline text-white/40" aria-hidden="true">
            •
          </span>
          <span className="text-white/90">
            Pre-order festive Christmas cakes, fruit cakes &amp; holiday treat boxes
          </span>
          <Link
            to="/order"
            className="inline-flex items-center gap-1 text-[#FF55F0] hover:text-white font-semibold underline underline-offset-4 transition-colors whitespace-nowrap"
          >
            Order Holiday Bakes
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Gentle Non-Blocking Snowfall & Sparkle Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden select-none"
      >
        {flakes.map((flake) => (
          <div
            key={flake.id}
            className={`pb-snowflake absolute -top-6 ${flake.colorClass}`}
            style={
              {
                left: `${flake.leftPct}%`,
                '--dur': `${flake.durationSec}s`,
                '--delay': `${flake.delaySec}s`,
                '--drift': `${flake.driftPx}px`,
              } as React.CSSProperties
            }
          >
            {flake.kind === 'sparkle' ? (
              <Sparkles style={{ width: flake.sizePx, height: flake.sizePx }} />
            ) : (
              <Snowflake style={{ width: flake.sizePx, height: flake.sizePx }} />
            )}
          </div>
        ))}
      </div>
    </>
  );
}
