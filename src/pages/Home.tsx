import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ExternalLink, MapPin, MessageCircle, ShoppingBag, Star } from 'lucide-react';
import Hero from '../components/Hero';
import SafeImage from '../components/SafeImage';
import CustomSectionsRenderer from '../components/CustomSectionsRenderer';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { BRAND_ASSETS } from '../data/cakes';
import { buildWhatsAppUrl, formatNaira } from '../lib/catalogService';

export default function Home() {
  const { treats, cakes, publishedBlogs, testimonials, siteConfig } = useCatalog();
  const { addItem } = useCart();

  const featuredTreats = treats.filter((t) => t.available).slice(0, 4);
  const featuredCakes = cakes.filter((c) => c.featured).slice(0, 4);
  const showcaseCakes = featuredCakes.length >= 4 ? featuredCakes : cakes.slice(0, 4);
  const latestPosts = publishedBlogs.slice(0, 3);

  const directWhatsApp = buildWhatsAppUrl(
    siteConfig.whatsappNumber,
    `Hi ${siteConfig.businessName}! I'd love to book a celebration cake or order fresh treats today.`,
  );

  return (
    <div className="bg-white">
      <Hero />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal mb-2">
              Freshly Baked Daily
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-royal-deep">
              Everyday <span className="font-calligraphy font-normal text-royal">Treats</span>
            </h2>
          </div>
          <Link
            to="/treats"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:text-royal-dark transition-colors"
          >
            View full menu
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredTreats.map((treat, idx) => (
            <motion.article
              key={treat.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="flex flex-col h-full rounded-2xl border border-plum-border bg-white overflow-hidden hover:border-royal/40 hover:shadow-lg hover:shadow-royal/5 transition-all"
            >
              <div className="aspect-[4/5] bg-orchid overflow-hidden">
                <SafeImage
                  src={treat.image}
                  alt={treat.name}
                  loading="eager"
                  fetchPriority={idx < 2 ? 'high' : 'auto'}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4 flex flex-col flex-1">
                <p className="text-xs text-ink-muted">
                  {treat.category || 'Treat Box'} · {treat.description}
                </p>
                <h3 className="font-display text-lg font-semibold text-royal-deep mt-1">
                  {treat.name}
                </h3>
                <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-royal tabular-nums">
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orchid text-royal font-semibold text-xs hover:bg-royal hover:text-white transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="bg-orchid/70 border-y border-plum-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 rounded-3xl overflow-hidden aspect-[4/3] bg-white border border-plum-border shadow-lg shadow-royal/10">
              <SafeImage
                src={BRAND_ASSETS.builderStudio}
                alt="Custom tiered cake prepared in the Probakes Creations studio"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal">
                Interactive Studio
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-royal-deep leading-tight">
                Design your dream cake{' '}
                <span className="font-calligraphy font-normal text-royal">tier by tier.</span>
              </h2>
              <p className="text-base text-ink-muted leading-relaxed">
                Pick 1 to 3 tiers, pair our signature sponge flavors and fillings, add gold leaf,
                royal purple drip glaze, fresh florals, and your exact board inscription—then send
                the complete estimate straight to our bakers on WhatsApp.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/builder"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-royal text-white font-semibold text-sm hover:bg-royal-dark transition-colors"
                >
                  Open Cake Builder
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/flavors"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-plum-border text-royal-deep font-semibold text-sm hover:bg-blush-pop transition-colors"
                >
                  Browse Flavors
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal mb-2">
              Handcrafted Portfolio
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-royal-deep">
              Celebration <span className="font-calligraphy font-normal text-royal">Cakes</span>
            </h2>
          </div>
          <Link
            to="/gallery"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:text-royal-dark transition-colors"
          >
            Explore all {cakes.length} designs
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {showcaseCakes.map((cake) => (
            <Link
              key={cake.docId}
              to="/gallery"
              className="group flex flex-col rounded-2xl border border-plum-border bg-white overflow-hidden hover:border-royal/40 hover:shadow-lg hover:shadow-royal/5 transition-all"
            >
              <div className="aspect-[4/5] bg-orchid overflow-hidden">
                <SafeImage
                  src={cake.img}
                  alt={`${cake.type} cake design #${cake.id}`}
                  loading="eager"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-3.5 sm:p-4">
                <p className="text-xs text-ink-muted">
                  {cake.type} · {cake.tiers} {cake.tiers === 1 ? 'Tier' : 'Tiers'}
                </p>
                <h3 className="font-display text-base sm:text-lg font-semibold text-royal-deep mt-0.5 line-clamp-1">
                  {cake.frosting}
                </h3>
                <p className="text-sm font-bold text-royal tabular-nums mt-2">
                  From {formatNaira(cake.priceNgn || 35000 + (cake.tiers - 1) * 32000)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {latestPosts.length > 0 && (
        <section className="bg-blush-pop/60 border-y border-plum-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal mb-2">
                  Probakes Journal
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-royal-deep">
                  Stories, Guides &amp;{' '}
                  <span className="font-calligraphy font-normal text-royal">Party Tips</span>
                </h2>
              </div>
              <Link
                to="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal hover:text-royal-dark transition-colors"
              >
                Read the blog
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestPosts.map((post) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="group flex flex-col h-full rounded-2xl bg-white border border-plum-border overflow-hidden hover:border-royal/40 hover:shadow-lg hover:shadow-royal/5 transition-all"
                >
                  <div className="aspect-[16/10] bg-orchid overflow-hidden">
                    <SafeImage
                      src={post.coverImage}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 flex flex-col flex-1">
                    <p className="text-xs text-ink-muted">
                      {post.category} · {post.readTimeMinutes} min read
                    </p>
                    <h3 className="font-display text-xl font-bold text-royal-deep mt-2 leading-snug group-hover:text-royal transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-sm text-ink-muted mt-2 line-clamp-2 leading-relaxed">
                      {post.excerpt}
                    </p>
                    <span className="mt-auto pt-4 inline-flex items-center gap-1 text-xs font-semibold text-royal">
                      Read article
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal mb-2">
              Happy Celebrations
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-royal-deep">
              Loved Across <span className="font-calligraphy font-normal text-royal">Lagos</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.slice(0, 3).map((review) => (
              <div
                key={review.id}
                className="rounded-2xl border border-plum-border bg-white p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex gap-1 text-frosting-deep" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm sm:text-base text-royal-deep leading-relaxed">
                    “{review.text}”
                  </p>
                </div>
                <p className="text-xs font-semibold text-royal">{review.author}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 rounded-3xl bg-gradient-to-r from-orchid via-blush-pop/70 to-orchid border border-plum-border px-6 py-8 sm:px-10 sm:py-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-royal text-white flex items-center justify-center shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-royal">
                  Find Our Lagos Bakehouse
                </p>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-royal-deep leading-snug">
                  {siteConfig.shopAddress?.trim() ||
                    '247 Ipaja Road, Lagos (by Opeki bus stop, by IKEDC/PHCN Ipaja - Alimosho, Lagos State, Nigeria)'}
                </h3>
                <p className="text-sm text-ink-muted">
                  Open 24 hours · See how far you are from our shop, calculate your driving route,
                  and preview your delivery zone live on Google Maps.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/delivery#find-us"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-royal text-white font-semibold text-sm hover:bg-royal-dark transition-colors"
              >
                Check My Distance
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  siteConfig.shopMapQuery?.trim() ||
                    siteConfig.shopAddress?.trim() ||
                    '247 Ipaja Road, Ipaja, Alimosho, Lagos, Nigeria',
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-plum-border text-royal-deep font-semibold text-sm hover:bg-blush-pop transition-colors"
              >
                <ExternalLink className="w-4 h-4 text-royal" />
                Google Maps
              </a>
            </div>
          </div>

          <div className="mt-8 rounded-3xl bg-royal-deep text-white px-6 py-10 sm:px-10 sm:py-12 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <h3 className="font-display text-2xl sm:text-3xl font-bold">
                Have a birthday, wedding, or office treat day coming up?
              </h3>
              <p className="text-sm text-white/80">
                Browse our Order Now menu or send your date directly to our bakers on WhatsApp.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 shrink-0">
              <Link
                to="/order"
                className="px-6 py-3.5 rounded-xl bg-frosting text-royal-deep font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                Start Your Order
              </Link>
              <a
                href={directWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/25 text-white font-semibold text-sm hover:bg-white/10 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Us
              </a>
            </div>
          </div>
        </section>
      )}
      <CustomSectionsRenderer page="home" />
    </div>
  );
}
