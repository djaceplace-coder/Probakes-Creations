import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import SafeImage from './SafeImage';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import type { CustomSection, SectionTargetPage, SectionTheme } from '../data/cakes';
import { formatNaira } from '../lib/catalogService';

function themeClasses(theme: SectionTheme) {
  switch (theme) {
    case 'royal':
      return {
        wrap: 'bg-royal-deep text-white border-y border-royal-deep',
        eyebrow: 'text-frosting',
        heading: 'text-white',
        body: 'text-white/80',
        cta: 'bg-frosting text-royal-deep hover:opacity-90',
        card: 'bg-white text-ink border-white/20',
      };
    case 'blush':
      return {
        wrap: 'bg-blush-pop/70 text-ink border-y border-plum-border',
        eyebrow: 'text-royal',
        heading: 'text-royal-deep',
        body: 'text-ink-muted',
        cta: 'bg-royal text-white hover:bg-royal-dark',
        card: 'bg-white text-ink border-plum-border',
      };
    case 'orchid':
      return {
        wrap: 'bg-orchid/70 text-ink border-y border-plum-border',
        eyebrow: 'text-royal',
        heading: 'text-royal-deep',
        body: 'text-ink-muted',
        cta: 'bg-royal text-white hover:bg-royal-dark',
        card: 'bg-white text-ink border-plum-border',
      };
    default:
      return {
        wrap: 'bg-white text-ink border-y border-plum-border/60',
        eyebrow: 'text-royal',
        heading: 'text-royal-deep',
        body: 'text-ink-muted',
        cta: 'bg-royal text-white hover:bg-royal-dark',
        card: 'bg-white text-ink border-plum-border',
      };
  }
}

function SectionCta({ section, className }: { section: CustomSection; className: string }) {
  if (!section.ctaLabel || !section.ctaLink) return null;
  const link = section.ctaLink.trim();
  const isExternal = link.startsWith('https://') || link.startsWith('http://');
  if (isExternal) {
    return (
      <a
        href={link}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-colors ${className}`}
      >
        {section.ctaLabel}
        <ArrowRight className="w-4 h-4" />
      </a>
    );
  }
  return (
    <Link
      to={link}
      className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-colors ${className}`}
    >
      {section.ctaLabel}
      <ArrowRight className="w-4 h-4" />
    </Link>
  );
}

export default function CustomSectionsRenderer({ page }: { page: SectionTargetPage }) {
  const { publishedSections, treats, cakes, publishedBlogs } = useCatalog();
  const { addItem } = useCart();

  const sections = publishedSections
    .filter((s) => s.targetPage === page)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  if (sections.length === 0) return null;

  return (
    <>
      {sections.map((section) => {
        const cls = themeClasses(section.theme);
        const filterKey = (section.categoryFilter || '').trim().toLowerCase();

        if (section.layout === 'banner') {
          return (
            <section key={section.id} className={cls.wrap}>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  {section.eyebrow && (
                    <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${cls.eyebrow}`}>
                      {section.eyebrow}
                    </p>
                  )}
                  <h2 className={`font-display text-2xl sm:text-3xl font-bold leading-tight ${cls.heading}`}>
                    {section.heading}
                  </h2>
                  <p className={`text-sm sm:text-base leading-relaxed ${cls.body}`}>
                    {section.body}
                  </p>
                </div>
                <div className="shrink-0">
                  <SectionCta section={section} className={cls.cta} />
                </div>
              </div>
            </section>
          );
        }

        if (section.layout === 'split') {
          return (
            <section key={section.id} className={cls.wrap}>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-18 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {section.imageUrl && (
                  <div className="lg:col-span-6 rounded-3xl overflow-hidden aspect-[4/3] bg-orchid border border-plum-border shadow-md">
                    <SafeImage
                      src={section.imageUrl}
                      alt={section.heading}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className={`${section.imageUrl ? 'lg:col-span-6' : 'lg:col-span-12 max-w-3xl'} space-y-4`}>
                  {section.eyebrow && (
                    <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${cls.eyebrow}`}>
                      {section.eyebrow}
                    </p>
                  )}
                  <h2 className={`font-display text-3xl sm:text-4xl font-bold leading-tight ${cls.heading}`}>
                    {section.heading}
                  </h2>
                  <p className={`text-base leading-relaxed whitespace-pre-line ${cls.body}`}>
                    {section.body}
                  </p>
                  <div className="pt-2">
                    <SectionCta section={section} className={cls.cta} />
                  </div>
                </div>
              </div>
            </section>
          );
        }

        if (section.layout === 'cards') {
          const matchingTreats = filterKey
            ? treats.filter(
                (t) =>
                  t.available &&
                  (t.category || '').toLowerCase() === filterKey,
              )
            : [];
          const matchingCakes = filterKey
            ? cakes.filter((c) => c.type.toLowerCase() === filterKey)
            : [];
          const matchingBlogs = filterKey
            ? publishedBlogs.filter((b) => b.category.toLowerCase() === filterKey)
            : [];

          const hasDynamicItems =
            matchingTreats.length > 0 || matchingCakes.length > 0 || matchingBlogs.length > 0;

          return (
            <section key={section.id} className={cls.wrap}>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-18 space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="max-w-2xl space-y-2">
                    {section.eyebrow && (
                      <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${cls.eyebrow}`}>
                        {section.eyebrow}
                      </p>
                    )}
                    <h2 className={`font-display text-3xl sm:text-4xl font-bold leading-tight ${cls.heading}`}>
                      {section.heading}
                    </h2>
                    <p className={`text-sm sm:text-base leading-relaxed ${cls.body}`}>
                      {section.body}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <SectionCta section={section} className={cls.cta} />
                  </div>
                </div>

                {hasDynamicItems ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {matchingTreats.slice(0, 4).map((treat) => (
                      <article
                        key={`sec-t-${treat.id}`}
                        className={`rounded-2xl border overflow-hidden flex flex-col ${cls.card}`}
                      >
                        <div className="aspect-[4/5] bg-orchid overflow-hidden">
                          <SafeImage
                            src={treat.image}
                            alt={treat.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 flex flex-col flex-1">
                          <p className="text-xs text-ink-muted">{treat.description}</p>
                          <h3 className="font-display text-lg font-semibold text-royal-deep mt-1">
                            {treat.name}
                          </h3>
                          <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-royal tabular-nums">
                              {treat.priceLabel || formatNaira(treat.priceNgn)}
                            </span>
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
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orchid text-royal text-xs font-semibold hover:bg-royal hover:text-white transition-colors"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              Add
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}

                    {matchingCakes.slice(0, 4).map((cake) => (
                      <Link
                        key={`sec-c-${cake.docId}`}
                        to="/gallery"
                        className={`rounded-2xl border overflow-hidden flex flex-col hover:border-royal/40 transition-colors ${cls.card}`}
                      >
                        <div className="aspect-[4/5] bg-orchid overflow-hidden">
                          <SafeImage
                            src={cake.img}
                            alt={`${cake.type} cake #${cake.id}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4">
                          <p className="text-xs text-ink-muted">
                            {cake.type} · {cake.tiers}T
                          </p>
                          <h3 className="font-display text-lg font-semibold text-royal-deep mt-0.5 line-clamp-1">
                            {cake.frosting}
                          </h3>
                          <p className="text-sm font-bold text-royal tabular-nums mt-1">
                            From {formatNaira(cake.priceNgn || 35000 + (cake.tiers - 1) * 32000)}
                          </p>
                        </div>
                      </Link>
                    ))}

                    {matchingBlogs.slice(0, 4).map((post) => (
                      <Link
                        key={`sec-b-${post.id}`}
                        to={`/blog/${post.slug}`}
                        className={`rounded-2xl border overflow-hidden flex flex-col hover:border-royal/40 transition-colors ${cls.card}`}
                      >
                        <div className="aspect-[16/10] bg-orchid overflow-hidden">
                          <SafeImage
                            src={post.coverImage}
                            alt={post.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 flex flex-col flex-1">
                          <p className="text-xs text-ink-muted">{post.category}</p>
                          <h3 className="font-display text-lg font-semibold text-royal-deep mt-1 line-clamp-2">
                            {post.title}
                          </h3>
                          <span className="mt-auto pt-3 inline-flex items-center gap-1 text-xs font-semibold text-royal">
                            Read more <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  section.imageUrl && (
                    <div className="rounded-3xl overflow-hidden max-w-4xl aspect-[16/9] border border-plum-border bg-orchid">
                      <SafeImage
                        src={section.imageUrl}
                        alt={section.heading}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )
                )}
              </div>
            </section>
          );
        }

        // Default: 'highlight'
        return (
          <section key={section.id} className={cls.wrap}>
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-16 text-center space-y-4">
              {section.eyebrow && (
                <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${cls.eyebrow}`}>
                  {section.eyebrow}
                </p>
              )}
              <h2 className={`font-display text-3xl sm:text-4xl font-bold leading-tight ${cls.heading}`}>
                {section.heading}
              </h2>
              <p className={`text-base leading-relaxed max-w-2xl mx-auto whitespace-pre-line ${cls.body}`}>
                {section.body}
              </p>
              {section.imageUrl && (
                <div className="pt-4">
                  <div className="rounded-3xl overflow-hidden aspect-[16/9] border border-plum-border bg-orchid">
                    <SafeImage
                      src={section.imageUrl}
                      alt={section.heading}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
              <div className="pt-3">
                <SectionCta section={section} className={cls.cta} />
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
