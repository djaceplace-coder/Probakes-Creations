import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle, Search, ShoppingBag, Sparkles } from 'lucide-react';
import SafeImage from '../components/SafeImage';
import CustomSectionsRenderer from '../components/CustomSectionsRenderer';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { buildWhatsAppUrl, formatNaira, logGuestOrderInquiry } from '../lib/catalogService';

type ScopeFilter = 'all' | 'treats' | 'cakes';

export default function Order() {
  const { treats, cakes, treatCategories, cakeCategories, siteConfig } = useCatalog();
  const { addItem, totalCount, setDrawerOpen } = useCart();

  const [scope, setScope] = useState<ScopeFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');

  const availableCategories = useMemo(() => {
    if (scope === 'treats') {
      const names = treatCategories.map((c) => c.name);
      return ['All', ...names];
    }
    if (scope === 'cakes') {
      const names = cakeCategories.map((c) => c.name);
      return ['All', ...names];
    }
    return ['All'];
  }, [scope, treatCategories, cakeCategories]);

  const queryText = search.trim().toLowerCase();

  const filteredTreats = useMemo(() => {
    if (scope === 'cakes') return [];
    return treats.filter((t) => {
      if (!t.available) return false;
      if (scope === 'treats' && selectedCategory !== 'All' && t.category !== selectedCategory) {
        return false;
      }
      if (!queryText) return true;
      return (
        t.name.toLowerCase().includes(queryText) ||
        t.description.toLowerCase().includes(queryText) ||
        (t.category || '').toLowerCase().includes(queryText)
      );
    });
  }, [treats, scope, selectedCategory, queryText]);

  const filteredCakes = useMemo(() => {
    if (scope === 'treats') return [];
    return cakes.filter((c) => {
      if (scope === 'cakes' && selectedCategory !== 'All' && c.type !== selectedCategory) {
        return false;
      }
      if (!queryText) return true;
      return (
        c.type.toLowerCase().includes(queryText) ||
        c.frosting.toLowerCase().includes(queryText) ||
        `cake #${c.id}`.includes(queryText)
      );
    });
  }, [cakes, scope, selectedCategory, queryText]);

  const handleScopeChange = (nextScope: ScopeFilter) => {
    setScope(nextScope);
    setSelectedCategory('All');
  };

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-gradient-to-b from-orchid to-white border-b border-plum-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal">
                Express Ordering · Lagos &amp; Nationwide
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-royal-deep">
                Order <span className="font-calligraphy font-normal text-royal">Fresh Today</span>
              </h1>
              <p className="text-base text-ink-muted leading-relaxed">
                Add everyday treat boxes or signature celebration cakes to your bag and check out
                directly on WhatsApp in one tap. Same-day Lagos cutoff is 12 PM.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-royal text-white font-semibold text-sm hover:bg-royal-dark transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                Open Bag ({totalCount})
              </button>
              <Link
                to="/builder"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-plum-border text-royal-deep font-semibold text-sm hover:bg-blush-pop transition-colors"
              >
                <Sparkles className="w-4 h-4 text-royal" />
                Custom Cake Builder
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="inline-flex rounded-xl border border-plum-border bg-white p-1 w-fit">
              {(
                [
                  { id: 'all', label: 'All Menu' },
                  { id: 'treats', label: 'Everyday Treats' },
                  { id: 'cakes', label: 'Celebration Cakes' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleScopeChange(tab.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                    scope === tab.id
                      ? 'bg-royal text-white'
                      : 'text-ink-muted hover:text-royal'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:max-w-sm">
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search donuts, meat pies, wedding cakes..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-plum-border bg-white text-sm text-ink focus:outline-none focus:border-royal"
              />
            </div>
          </div>

          {availableCategories.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    selectedCategory === cat
                      ? 'bg-blush-pop border-royal text-royal'
                      : 'bg-white border-plum-border text-ink-muted hover:border-royal/40'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {filteredTreats.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-royal-deep">
                Everyday Treats
              </h2>
              <span className="text-xs font-medium text-ink-muted">
                {filteredTreats.length} available
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTreats.map((treat) => {
                const waUrl = buildWhatsAppUrl(
                  siteConfig.whatsappNumber,
                  `Hi ${siteConfig.businessName}! I'd like to order ${treat.name} (${treat.description}) — ${treat.priceLabel}.`,
                );
                return (
                  <article
                    key={treat.id}
                    className="flex flex-col h-full rounded-2xl border border-plum-border bg-white overflow-hidden hover:border-royal/40 hover:shadow-lg hover:shadow-royal/5 transition-all"
                  >
                    <div className="aspect-[4/5] bg-orchid overflow-hidden">
                      <SafeImage
                        src={treat.image}
                        alt={treat.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-5 flex flex-col flex-1">
                      <p className="text-xs text-ink-muted">
                        {treat.category || 'Treat Box'} · {treat.description}
                      </p>
                      <h3 className="font-display text-xl font-semibold text-royal-deep mt-1">
                        {treat.name}
                      </h3>
                      <p className="text-lg font-bold text-royal tabular-nums mt-2">
                        {treat.priceLabel || formatNaira(treat.priceNgn)}
                      </p>
                      <div className="mt-auto pt-4 grid grid-cols-2 gap-2.5">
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
                          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-royal text-white text-xs font-semibold hover:bg-royal-dark transition-colors"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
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
                              summary: `${treat.name} (${treat.description}) — ${treat.priceLabel}`,
                              quantityLabel: treat.description,
                              priceNgn: treat.priceNgn,
                            })
                          }
                          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-orchid text-royal text-xs font-semibold hover:bg-blush-pop border border-plum-border transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {filteredCakes.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-royal-deep">
                Signature Cakes
              </h2>
              <span className="text-xs font-medium text-ink-muted">
                {filteredCakes.length} designs
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {filteredCakes.map((cake) => {
                const price = cake.priceNgn || 35000 + (cake.tiers - 1) * 32000;
                const waUrl = buildWhatsAppUrl(
                  siteConfig.whatsappNumber,
                  `Hi ${siteConfig.businessName}! I'd like to order a replica of Cake #${cake.id} (${cake.type}, ${cake.tiers} Tier(s), ${cake.frosting}) — estimated from ${formatNaira(price)}.`,
                );
                return (
                  <article
                    key={cake.docId}
                    className="flex flex-col h-full rounded-2xl border border-plum-border bg-white overflow-hidden hover:border-royal/40 hover:shadow-lg hover:shadow-royal/5 transition-all"
                  >
                    <div className="aspect-[4/5] bg-orchid overflow-hidden">
                      <SafeImage
                        src={cake.img}
                        alt={`${cake.type} Cake #${cake.id}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3.5 sm:p-4 flex flex-col flex-1">
                      <p className="text-xs text-ink-muted">
                        #{cake.id} · {cake.type} · {cake.tiers}T
                      </p>
                      <h3 className="font-display text-base sm:text-lg font-semibold text-royal-deep mt-0.5 line-clamp-1">
                        {cake.frosting}
                      </h3>
                      <p className="text-sm font-bold text-royal tabular-nums mt-1.5">
                        From {formatNaira(price)}
                      </p>
                      <div className="mt-auto pt-3 flex flex-col gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            addItem({
                              id: `cake-${cake.docId}`,
                              kind: 'cake',
                              name: `${cake.type} Cake #${cake.id}`,
                              subtitle: `${cake.tiers} Tier(s) · ${cake.frosting}`,
                              unitPriceNgn: price,
                              image: cake.img,
                            })
                          }
                          className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-royal text-white text-xs font-semibold hover:bg-royal-dark transition-colors"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          Add to Bag
                        </button>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() =>
                            void logGuestOrderInquiry({
                              kind: 'replica_cake',
                              itemName: `${cake.type} Cake #${cake.id}`,
                              summary: `${cake.tiers} Tier(s) · ${cake.frosting}`,
                              tiers: cake.tiers,
                              priceNgn: price,
                              baseCakeRef: cake.docId,
                            })
                          }
                          className="inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-orchid text-royal text-xs font-semibold hover:bg-blush-pop transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp Replica
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {filteredTreats.length === 0 && filteredCakes.length === 0 && (
          <div className="py-20 text-center space-y-4">
            <p className="font-display text-2xl text-royal-deep">No matching items found</p>
            <p className="text-sm text-ink-muted">
              Try clearing your search filter or build your custom cake from scratch.
            </p>
            <div className="flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setScope('all');
                  setSelectedCategory('All');
                }}
                className="px-5 py-2.5 rounded-xl bg-orchid text-royal font-semibold text-sm"
              >
                Reset Filters
              </button>
              <Link
                to="/builder"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-royal text-white font-semibold text-sm"
              >
                Cake Builder
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
      <CustomSectionsRenderer page="order" />
    </div>
  );
}
