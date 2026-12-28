import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Link2,
  MapPin,
  MessageCircle,
  Sparkles,
  X,
} from 'lucide-react';
import SafeImage from '../components/SafeImage';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppUrl } from '../lib/catalogService';

function isSafeInternalOrHttpsLink(href?: string): string {
  if (!href) return '/order';
  const trimmed = href.trim();
  if (trimmed.startsWith('/') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  return '/order';
}

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const { publishedBlogs, siteConfig } = useCatalog();
  const [copied, setCopied] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const post = publishedBlogs.find((p) => p.slug === slug);
  const gallery = post?.gallery || [];

  useEffect(() => {
    if (lightboxIndex === null || gallery.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % gallery.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + gallery.length) % gallery.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, gallery.length]);

  if (!post) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-royal-deep">Story not found</h1>
        <p className="text-sm text-ink-muted max-w-md">
          This story may have been moved or unpublished. Browse our latest bakehouse guides and events instead.
        </p>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-royal text-white font-semibold text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Blog
        </Link>
      </div>
    );
  }

  const isEvent = post.postKind === 'event';
  const related = publishedBlogs.filter((p) => p.id !== post.id).slice(0, 2);
  const articleUrl = `${siteConfig.canonicalUrl.replace(/\/$/, '')}/blog/${post.slug}`;
  const shareWhatsApp = buildWhatsAppUrl(
    siteConfig.whatsappNumber,
    `Hi ${siteConfig.businessName}! I saw "${post.title}" on your blog and I'd like to ask about booking something similar.`,
  );
  const safeCta = isSafeInternalOrHttpsLink(post.ctaLink);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(articleUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="bg-[#FDF9FF] min-h-screen pb-16">
      {/* Editorial Header */}
      <header className="bg-white border-b border-plum-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 space-y-6">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-royal transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            All Stories &amp; Events
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            {isEvent && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-royal-deep text-white text-xs font-semibold">
                <Camera className="w-3.5 h-3.5 text-frosting" />
                Event Showcase
              </span>
            )}
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal">
              {post.category} · {post.readTimeMinutes} min read
              {gallery.length > 0 ? ` · ${gallery.length} photos` : ''}
            </p>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-royal-deep leading-[1.12]">
            {post.title}
          </h1>

          <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
            {post.excerpt}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-plum-border">
            <p className="text-xs sm:text-sm text-ink-muted">
              By <strong className="text-royal-deep font-semibold">{post.author}</strong> ·{' '}
              {post.publishedAt}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-plum-border bg-white text-xs font-semibold text-royal-deep hover:bg-orchid transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-royal" /> : <Link2 className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy link'}
              </button>
              <a
                href={shareWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-orchid text-xs font-semibold text-royal hover:bg-blush-pop transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Ask on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Cover Image */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-4 sm:-mt-6">
        <div className="aspect-[16/9] rounded-3xl overflow-hidden bg-orchid border border-plum-border shadow-xl shadow-royal/10">
          <SafeImage
            src={post.coverImage}
            alt={post.title}
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Standout Event Details Strip */}
      {isEvent && (post.eventDate || post.eventLocation || post.eventHighlights) && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <div className="rounded-3xl bg-gradient-to-r from-orchid via-blush-pop/60 to-orchid border border-plum-border p-6 sm:p-7 space-y-4">
            <div className="flex flex-wrap gap-6">
              {post.eventDate && (
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-royal mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                      Event Date
                    </p>
                    <p className="text-sm font-bold text-royal-deep">{post.eventDate}</p>
                  </div>
                </div>
              )}
              {post.eventLocation && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-royal mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                      Location
                    </p>
                    <p className="text-sm font-bold text-royal-deep">{post.eventLocation}</p>
                  </div>
                </div>
              )}
            </div>
            {post.eventHighlights && (
              <div className="flex items-start gap-2.5 pt-3 border-t border-plum-border/80">
                <Sparkles className="w-4 h-4 text-royal mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                    Event Highlights
                  </p>
                  <p className="text-sm text-royal-deep leading-relaxed">{post.eventHighlights}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Structured Writeup Renderer */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        {post.blocks.map((block) => {
          if (block.type === 'heading') {
            return (
              <h2
                key={block.id}
                className="font-display text-2xl sm:text-3xl font-bold text-royal-deep pt-4 leading-snug"
              >
                {block.text}
              </h2>
            );
          }

          if (block.type === 'quote') {
            return (
              <blockquote
                key={block.id}
                className="my-6 rounded-2xl bg-blush-pop/70 border border-plum-border p-6 font-calligraphy text-xl sm:text-2xl text-royal-deep leading-relaxed"
              >
                “{block.text}”
              </blockquote>
            );
          }

          if (block.type === 'list') {
            return (
              <ul
                key={block.id}
                className="space-y-3 pl-5 list-disc marker:text-royal text-base text-ink leading-relaxed"
              >
                {(block.items || []).map((item, idx) => (
                  <li key={`${block.id}-${idx}`}>{item}</li>
                ))}
              </ul>
            );
          }

          if (block.type === 'image') {
            return (
              <figure key={block.id} className="my-6 space-y-2">
                <div className="rounded-2xl overflow-hidden bg-orchid border border-plum-border">
                  <SafeImage
                    src={block.imageUrl || ''}
                    alt={block.caption || post.title}
                    className="w-full max-h-[520px] object-cover"
                  />
                </div>
                {block.caption && (
                  <figcaption className="text-xs text-ink-muted text-center">
                    {block.caption}
                  </figcaption>
                )}
              </figure>
            );
          }

          return (
            <p key={block.id} className="text-base sm:text-[17px] text-ink/90 leading-[1.8]">
              {block.text}
            </p>
          );
        })}
      </div>

      {/* Event Photo Gallery (up to 10 photos + tap-to-open Lightbox) */}
      {gallery.length > 0 && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal">
                Photo Gallery
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-royal-deep">
                Highlights From This Event ({gallery.length})
              </h2>
            </div>
            <p className="text-xs text-ink-muted hidden sm:block">
              Tap any photo to view full screen
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {gallery.map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className={`group relative rounded-2xl overflow-hidden bg-orchid border border-plum-border text-left focus-visible:outline-2 focus-visible:outline-royal ${
                  idx === 0 && gallery.length >= 3 ? 'col-span-2 aspect-[16/10]' : 'aspect-[4/3]'
                }`}
              >
                <SafeImage
                  src={photo.url}
                  alt={photo.caption || `${post.title} photo ${idx + 1}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {photo.caption && (
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-royal-deep/80 to-transparent px-3 py-2.5 text-xs text-white line-clamp-1">
                    {photo.caption}
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Contextual CTA Card */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="rounded-3xl bg-royal-deep text-white p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-frosting">
              {isEvent ? 'Planning an Event?' : 'Bake With Us'}
            </p>
            <h3 className="font-display text-2xl font-bold">
              {isEvent
                ? 'Want a custom setup like this?'
                : 'Ready to bring this idea to life?'}
            </h3>
            <p className="text-sm text-white/75">
              Customize your cake online or send your event date directly on WhatsApp.
            </p>
          </div>
          {safeCta.startsWith('https://') ? (
            <a
              href={safeCta}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-frosting text-royal-deep font-semibold text-sm hover:opacity-90 shrink-0"
            >
              {post.ctaLabel || 'Order on WhatsApp'}
              <ArrowRight className="w-4 h-4" />
            </a>
          ) : (
            <Link
              to={safeCta}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-frosting text-royal-deep font-semibold text-sm hover:opacity-90 shrink-0"
            >
              {post.ctaLabel || 'Order Now'}
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>

      {/* Related Stories */}
      {related.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 border-t border-plum-border">
          <h2 className="font-display text-2xl font-bold text-royal-deep mb-6">
            More from the Journal
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {related.map((item) => (
              <Link
                key={item.id}
                to={`/blog/${item.slug}`}
                className="group rounded-2xl bg-white border border-plum-border overflow-hidden hover:border-royal/40 transition-all"
              >
                <div className="aspect-[16/9] bg-orchid overflow-hidden">
                  <SafeImage
                    src={item.coverImage}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs text-ink-muted">
                    {item.postKind === 'event' ? 'Event · ' : ''}
                    {item.category} · {item.readTimeMinutes} min read
                  </p>
                  <h3 className="font-display text-lg font-bold text-royal-deep mt-1 group-hover:text-royal transition-colors">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Full-Screen Event Photo Lightbox */}
      <AnimatePresence>
        {lightboxIndex !== null && gallery[lightboxIndex] && (
          <div
            className="fixed inset-0 z-[80] bg-black/90 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Event photo viewer"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close photo viewer"
              className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/15 text-white hover:bg-white/25 flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>

            {gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex - 1 + gallery.length) % gallery.length)
                  }
                  aria-label="Previous photo"
                  className="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-white/15 text-white hover:bg-white/25 flex items-center justify-center"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % gallery.length)}
                  aria-label="Next photo"
                  className="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-white/15 text-white hover:bg-white/25 flex items-center justify-center"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}

            <motion.div
              key={gallery[lightboxIndex].id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="max-w-4xl w-full flex flex-col items-center gap-3"
            >
              <img
                src={gallery[lightboxIndex].url}
                alt={gallery[lightboxIndex].caption || `${post.title} photo ${lightboxIndex + 1}`}
                className="max-h-[78vh] w-auto max-w-full rounded-2xl object-contain"
              />
              <div className="text-center text-white/90 text-sm space-y-1">
                <p className="text-xs font-semibold text-white/70">
                  Photo {lightboxIndex + 1} of {gallery.length}
                </p>
                {gallery[lightboxIndex].caption && <p>{gallery[lightboxIndex].caption}</p>}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </article>
  );
}
