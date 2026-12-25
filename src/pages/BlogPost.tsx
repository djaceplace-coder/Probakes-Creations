import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Link2, MessageCircle } from 'lucide-react';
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

  const post = publishedBlogs.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-royal-deep">Article not found</h1>
        <p className="text-sm text-ink-muted max-w-md">
          This story may have been moved or unpublished. Browse our latest bakehouse guides instead.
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

  const related = publishedBlogs.filter((p) => p.id !== post.id).slice(0, 2);
  const articleUrl = `${siteConfig.canonicalUrl.replace(/\/$/, '')}/blog/${post.slug}`;
  const shareWhatsApp = buildWhatsAppUrl(
    siteConfig.whatsappNumber,
    `Hi ${siteConfig.businessName}! I just read "${post.title}" on your blog and I'd like to ask about placing an order.`,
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
      {/* Editorial Article Header */}
      <header className="bg-white border-b border-plum-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 space-y-6">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-royal transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            All Journal Stories
          </Link>

          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal">
            {post.category} · {post.readTimeMinutes} min read
          </p>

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

      {/* Safe Structured Block Renderer (no raw HTML injection) */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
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

        {/* Contextual CTA Card */}
        <div className="mt-10 rounded-3xl bg-royal-deep text-white p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-frosting">
              Bake With Us
            </p>
            <h3 className="font-display text-2xl font-bold">
              Ready to bring this idea to life?
            </h3>
            <p className="text-sm text-white/75">
              Customize your cake online or send a quick message on WhatsApp.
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
    </article>
  );
}
