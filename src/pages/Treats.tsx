import { useMemo, useState } from 'react';
import { MessageCircle, ShoppingBag } from 'lucide-react';
import SafeImage from '../components/SafeImage';
import CustomSectionsRenderer from '../components/CustomSectionsRenderer';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { buildWhatsAppUrl, formatNaira, logGuestOrderInquiry } from '../lib/catalogService';

export default function Treats() {
  const { treats, treatCategories, siteConfig } = useCatalog();
  const { addItem } = useCart();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const names = treatCategories.map((c) => c.name);
    const fromItems = treats.map((t) => t.category || 'Donuts & Sweet');
    return ['All', ...Array.from(new Set([...names, ...fromItems]))];
  }, [treatCategories, treats]);

  const visibleTreats = useMemo(
    () =>
      treats.filter((t) => {
        if (!t.available) return false;
        if (selectedCategory === 'All') return true;
        return (t.category || 'Donuts & Sweet') === selectedCategory;
      }),
    [treats, selectedCategory],
  );

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-gradient-to-b from-blush-pop/70 via-orchid/50 to-white border-b border-plum-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal mb-2">
            Fresh Out the Oven
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-royal-deep">
            Everyday <span className="font-calligraphy font-normal text-royal">Treats</span>
          </h1>
          <p className="text-base text-ink-muted max-w-xl mx-auto mt-3">
            Fluffy jam donuts, flaky meat pies, cupcakes, small chops platters, and chilled fruit
            cups—made fresh daily with transparent Naira pricing.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                  selectedCategory === cat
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleTreats.map((treat, idx) => {
            const waUrl = buildWhatsAppUrl(
              siteConfig.whatsappNumber,
              `Hi ${siteConfig.businessName}! I saw the ${treat.name} (${treat.description}) for ${treat.priceLabel || formatNaira(treat.priceNgn)}. I'd like to place an order!`,
            );
            return (
              <article
                key={treat.id}
                className="flex flex-col h-full rounded-2xl border border-plum-border bg-white overflow-hidden hover:border-royal/40 hover:shadow-lg hover:shadow-royal/5 transition-all"
              >
                <div className="aspect-[4/5] bg-orchid overflow-hidden">
                  <SafeImage
                    src={treat.image}
                    alt={`${treat.name} — ${treat.description}`}
                    loading={idx < 6 ? 'eager' : 'lazy'}
                    fetchPriority={idx < 3 ? 'high' : 'auto'}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <p className="text-xs text-ink-muted">
                    {treat.category || 'Treat Box'} · {treat.description}
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-royal-deep mt-1">
                    {treat.name}
                  </h2>
                  <p className="text-xl font-bold text-royal tabular-nums mt-2">
                    {treat.priceLabel || formatNaira(treat.priceNgn)}
                  </p>
                  <div className="mt-auto pt-5 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        addItem({
                          id: `treat-${treat.id}`,
                          kind: 'treat',
                          name: treat.name,
                          subtitle: treat.description,
                          unitPriceNgn: treat.priceNgn,
                          image: treat.image,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-royal text-white text-xs sm:text-sm font-semibold hover:bg-royal-dark transition-colors"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Add to Bag
                    </button>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        void logGuestOrderInquiry({
                          kind: 'treat',
                          itemName: treat.name,
                          summary: `${treat.name} (${treat.description}) — ${treat.priceLabel || formatNaira(treat.priceNgn)}`,
                          quantityLabel: treat.description,
                          priceNgn: treat.priceNgn,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 py-3 px-3 rounded-xl bg-orchid text-royal text-xs sm:text-sm font-semibold hover:bg-blush-pop border border-plum-border transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      WhatsApp
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <CustomSectionsRenderer page="treats" />
    </div>
  );
}
