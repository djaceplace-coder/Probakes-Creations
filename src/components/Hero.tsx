import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Clock, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { BRAND_ASSETS } from '../data/cakes';
import SafeImage from './SafeImage';

export default function Hero() {
  const { siteConfig, cakes } = useCatalog();
  const headline =
    siteConfig.heroHeadline || 'Celebrations baked in bold color & joy.';
  const subheadline =
    siteConfig.heroSubheadline ||
    'Handcrafted custom cakes, flaky pastries, and freshly glazed treats made daily in Lagos. Same-day delivery before 12 PM.';

  // Split headline cleanly so the last few words shine in italic calligraphy
  const words = headline.trim().split(' ');
  const splitIdx = Math.max(1, words.length - 3);
  const leadText = words.slice(0, splitIdx).join(' ');
  const accentText = words.slice(splitIdx).join(' ');

  const trustPoints = [
    { icon: Clock, label: 'Same-day Lagos cutoff: 12 PM' },
    { icon: Truck, label: 'Nationwide cold-chain delivery' },
    { icon: Sparkles, label: `${cakes.length}+ custom cake designs` },
    { icon: ShieldCheck, label: 'Direct WhatsApp checkout' },
  ];

  return (
    <section className="relative bg-gradient-to-b from-orchid/70 via-blush-pop/40 to-white border-b border-plum-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 md:pt-14 md:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Editorial Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-royal">
              {siteConfig.businessName} · Lagos Bakehouse
            </p>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.08] tracking-tight text-royal-deep">
              {leadText}{' '}
              <span className="font-calligraphy font-normal text-royal">
                {accentText}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-ink-muted leading-relaxed max-w-xl">
              {subheadline}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to="/order"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-royal text-white font-semibold text-sm hover:bg-royal-dark transition-colors shadow-md shadow-royal/20"
              >
                Order Now
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/builder"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white border border-plum-border text-royal-deep font-semibold text-sm hover:bg-blush-pop hover:border-royal/40 transition-colors"
              >
                Build a Custom Cake
              </Link>
            </div>
          </motion.div>

          {/* Visual Showcase Column */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-3xl overflow-hidden aspect-[4/3] bg-orchid border border-plum-border shadow-xl shadow-royal/10">
              <SafeImage
                src={BRAND_ASSETS.heroCake}
                alt="Signature Probakes Creations celebration cake with vibrant purple and pink buttercream"
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Clean Full-Width Trust Strip */}
      <div className="border-t border-plum-border bg-white/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {trustPoints.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-royal-deep"
              >
                <Icon className="w-4 h-4 text-royal shrink-0" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
