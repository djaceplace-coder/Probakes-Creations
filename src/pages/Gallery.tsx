import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, Layers, MessageCircle, ShoppingBag, Sparkles, X } from 'lucide-react';
import SafeImage from '../components/SafeImage';
import CustomSectionsRenderer from '../components/CustomSectionsRenderer';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import type { CakeItem } from '../data/cakes';
import { buildWhatsAppUrl, formatNaira, logGuestOrderInquiry } from '../lib/catalogService';

export default function Gallery() {
  const { cakes, cakeCategories, siteConfig } = useCatalog();
  const { addItem } = useCart();

  const [filter, setFilter] = useState('All');
  const [selectedCake, setSelectedCake] = useState<CakeItem | null>(null);

  const categories = useMemo(() => {
    const dynamicNames = cakeCategories.map((c) => c.name);
    const cakeNames = cakes.map((c) => c.type);
    return ['All', ...Array.from(new Set([...dynamicNames, ...cakeNames]))];
  }, [cakeCategories, cakes]);

  const filteredCakes = useMemo(
    () => (filter === 'All' ? cakes : cakes.filter((c) => c.type === filter)),
    [cakes, filter],
  );

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-gradient-to-b from-orchid to-white border-b border-plum-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal mb-2">
            Handcrafted Portfolio
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-royal-deep">
            Cake <span className="font-calligraphy font-normal text-royal">Gallery</span>
          </h1>
          <p className="text-base text-ink-muted max-w-xl mx-auto mt-3">
            Explore {cakes.length} celebration designs baked in our Lagos studio. Tap any cake to
            view tier details, add to your bag, or order an exact replica on WhatsApp.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                  filter === cat
                    ? 'bg-royal border-royal text-white shadow-sm'
                    : 'bg-white border-plum-border text-ink-muted hover:border-royal/40 hover:text-royal'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredCakes.map((cake, idx) => {
            const price = cake.priceNgn || 35000 + (cake.tiers - 1) * 32000;
            return (
              <motion.button
                key={cake.docId}
                type="button"
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                onClick={() => setSelectedCake(cake)}
                className="text-left group flex flex-col rounded-2xl border border-plum-border bg-white overflow-hidden hover:border-royal/40 hover:shadow-lg hover:shadow-royal/5 transition-all"
              >
                <div className="aspect-[4/5] bg-orchid overflow-hidden w-full">
                  <SafeImage
                    src={cake.img}
                    alt={`${cake.type} Cake #${cake.id} — ${cake.frosting}`}
                    loading={idx < 8 ? 'eager' : 'lazy'}
                    fetchPriority={idx < 4 ? 'high' : 'auto'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-3.5 sm:p-4 w-full">
                  <p className="text-xs text-ink-muted">
                    #{cake.id} · {cake.type} · {cake.tiers}T
                  </p>
                  <h2 className="font-display text-base sm:text-lg font-semibold text-royal-deep mt-0.5 line-clamp-1">
                    {cake.frosting}
                  </h2>
                  <p className="text-sm font-bold text-royal tabular-nums mt-1.5">
                    From {formatNaira(price)}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      <AnimatePresence>
        {selectedCake && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedCake.type} Cake #${selectedCake.id}`}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCake(null)}
              className="absolute inset-0 bg-royal-deep/55 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl grid grid-cols-1 md:grid-cols-2"
            >
              <button
                type="button"
                onClick={() => setSelectedCake(null)}
                aria-label="Close cake details"
                className="absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-white/90 text-royal-deep flex items-center justify-center shadow hover:bg-orchid transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="aspect-[4/5] md:aspect-auto bg-orchid overflow-hidden">
                <SafeImage
                  src={selectedCake.img}
                  alt={`${selectedCake.type} Cake #${selectedCake.id}`}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-royal">
                    Design #{selectedCake.id} · {selectedCake.type}
                  </p>
                  <h2 className="font-display text-3xl font-bold text-royal-deep">
                    {selectedCake.frosting}
                  </h2>
                  <p className="text-2xl font-bold text-royal tabular-nums">
                    From{' '}
                    {formatNaira(
                      selectedCake.priceNgn || 35000 + (selectedCake.tiers - 1) * 32000,
                    )}
                  </p>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="rounded-xl bg-orchid p-3.5">
                      <Layers className="w-4 h-4 text-royal mb-1" />
                      <p className="text-xs text-ink-muted">Structure</p>
                      <p className="text-sm font-semibold text-royal-deep">
                        {selectedCake.tiers} {selectedCake.tiers === 1 ? 'Tier' : 'Tiers'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-orchid p-3.5">
                      <Clock className="w-4 h-4 text-royal mb-1" />
                      <p className="text-xs text-ink-muted">Craft Time</p>
                      <p className="text-sm font-semibold text-royal-deep">
                        {selectedCake.hours} hrs prep
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const price =
                        selectedCake.priceNgn || 35000 + (selectedCake.tiers - 1) * 32000;
                      addItem({
                        id: `cake-${selectedCake.docId}`,
                        kind: 'cake',
                        name: `${selectedCake.type} Cake #${selectedCake.id}`,
                        subtitle: `${selectedCake.tiers} Tier(s) · ${selectedCake.frosting}`,
                        unitPriceNgn: price,
                        image: selectedCake.img,
                      });
                      setSelectedCake(null);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-royal text-white font-semibold text-sm hover:bg-royal-dark transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Add to Order Bag
                  </button>

                  <a
                    href={buildWhatsAppUrl(
                      siteConfig.whatsappNumber,
                      `Hi ${siteConfig.businessName}! I saw Cake #${selectedCake.id} (${selectedCake.type}, ${selectedCake.tiers} Tier(s), ${selectedCake.frosting}) in your gallery. Can we order an exact replica?\nPhoto: ${selectedCake.img.startsWith('http') ? selectedCake.img : `${siteConfig.canonicalUrl}/gallery`}`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      void logGuestOrderInquiry({
                        kind: 'replica_cake',
                        itemName: `${selectedCake.type} Cake #${selectedCake.id}`,
                        summary: `${selectedCake.tiers} Tier(s) · ${selectedCake.frosting}`,
                        tiers: selectedCake.tiers,
                        priceNgn:
                          selectedCake.priceNgn || 35000 + (selectedCake.tiers - 1) * 32000,
                        baseCakeRef: selectedCake.docId,
                      })
                    }
                    className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-blush-pop border border-royal/30 text-royal-deep font-semibold text-sm hover:bg-orchid transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-royal" />
                    Order Exact Replica on WhatsApp
                  </a>

                  <Link
                    to={`/builder?base=${encodeURIComponent(selectedCake.docId)}&tiers=${selectedCake.tiers}`}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-xs font-semibold text-royal hover:underline"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Customize this design in Cake Builder
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <CustomSectionsRenderer page="gallery" />
    </div>
  );
}
