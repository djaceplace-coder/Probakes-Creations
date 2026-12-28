import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Camera,
  Eye,
  Heading2,
  Image as ImageIcon,
  List,
  MapPin,
  Plus,
  Quote,
  Save,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import ImageField from './ImageField';
import type { BlogBlock, BlogGalleryImage, BlogPost, CategoryItem } from '../../data/cakes';
import { slugify, upsertBlogPost } from '../../lib/catalogService';
import { compressGalleryImageToDataUrl } from '../../lib/imageUpload';

interface AdminBlogEditorProps {
  adminHash: string;
  initialPost: BlogPost | null;
  blogCategories: CategoryItem[];
  onSaved: () => Promise<void>;
  onCancel: () => void;
}

const MAX_EVENT_PHOTOS = 10;

function createBlock(type: BlogBlock['type']): BlogBlock {
  const id = `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  if (type === 'list') return { id, type, items: ['First point'] };
  if (type === 'image') return { id, type, imageUrl: '', caption: '' };
  return { id, type, text: '' };
}

function estimateReadingMinutes(excerpt: string, highlights: string, blocks: BlogBlock[]): number {
  const words = [
    excerpt,
    highlights,
    ...blocks.map((b) =>
      b.type === 'list' ? (b.items || []).join(' ') : `${b.text || ''} ${b.caption || ''}`,
    ),
  ]
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

export default function AdminBlogEditor({
  adminHash,
  initialPost,
  blogCategories,
  onSaved,
  onCancel,
}: AdminBlogEditorProps) {
  const isEditing = Boolean(initialPost);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const [postKind, setPostKind] = useState<'article' | 'event'>(
    initialPost?.postKind === 'event' ? 'event' : 'article',
  );
  const [title, setTitle] = useState(initialPost?.title || '');
  const [slug, setSlug] = useState(initialPost?.slug || '');
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || '');
  const [category, setCategory] = useState(
    initialPost?.category || blogCategories[0]?.name || 'Cake Guides',
  );
  const [author, setAuthor] = useState(initialPost?.author || 'Probakes Kitchen');
  const [coverImage, setCoverImage] = useState(initialPost?.coverImage || '');
  const [publishedAt, setPublishedAt] = useState(
    initialPost?.publishedAt || new Date().toISOString().split('T')[0],
  );
  const [eventDate, setEventDate] = useState(initialPost?.eventDate || '');
  const [eventLocation, setEventLocation] = useState(initialPost?.eventLocation || '');
  const [eventHighlights, setEventHighlights] = useState(initialPost?.eventHighlights || '');
  const [gallery, setGallery] = useState<BlogGalleryImage[]>(
    Array.isArray(initialPost?.gallery) ? initialPost.gallery.slice(0, MAX_EVENT_PHOTOS) : [],
  );
  const [galleryBusy, setGalleryBusy] = useState(false);

  const [published, setPublished] = useState(initialPost?.published ?? true);
  const [featured, setFeatured] = useState(Boolean(initialPost?.featured));
  const [seoTitle, setSeoTitle] = useState(initialPost?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(initialPost?.seoDescription || '');
  const [ctaLabel, setCtaLabel] = useState(initialPost?.ctaLabel || 'Order on WhatsApp');
  const [ctaLink, setCtaLink] = useState(initialPost?.ctaLink || '/order');
  const [blocks, setBlocks] = useState<BlogBlock[]>(
    initialPost?.blocks?.length ? initialPost.blocks : [createBlock('paragraph')],
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const computedReadTime = estimateReadingMinutes(excerpt, eventHighlights, blocks);

  const handleTitleChange = (next: string) => {
    setTitle(next);
    if (!isEditing) setSlug(slugify(next));
  };

  const handleKindSwitch = (kind: 'article' | 'event') => {
    setPostKind(kind);
    if (kind === 'event' && (!category || category === 'Cake Guides')) {
      setCategory('Events');
    }
  };

  const handleUploadGalleryFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files || []);
    e.target.value = '';
    if (fileList.length === 0) return;

    const remaining = MAX_EVENT_PHOTOS - gallery.length;
    if (remaining <= 0) {
      setError(`Maximum of ${MAX_EVENT_PHOTOS} event photos reached.`);
      return;
    }

    const toProcess = fileList.slice(0, remaining);
    setGalleryBusy(true);
    setError('');
    try {
      const added: BlogGalleryImage[] = [];
      for (const file of toProcess) {
        const compressed = await compressGalleryImageToDataUrl(file);
        added.push({
          id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url: compressed,
          caption: '',
        });
      }
      setGallery((prev) => [...prev, ...added].slice(0, MAX_EVENT_PHOTOS));
      if (!coverImage && added[0]?.url) {
        setCoverImage(added[0].url);
      }
      if (fileList.length > remaining) {
        setError(`Added ${added.length} photos (limit is ${MAX_EVENT_PHOTOS} photos per event).`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload one of the event photos.');
    } finally {
      setGalleryBusy(false);
    }
  };

  const moveGalleryItem = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= gallery.length) return;
    const copy = [...gallery];
    const tmp = copy[index];
    copy[index] = copy[target];
    copy[target] = tmp;
    setGallery(copy);
  };

  const moveBlock = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const temp = copy[index];
    copy[index] = copy[target];
    copy[target] = temp;
    setBlocks(copy);
  };

  const updateBlock = (index: number, patch: Partial<BlogBlock>) => {
    setBlocks((prev) => prev.map((b, i) => (i === index ? { ...b, ...patch } : b)));
  };

  const removeBlock = (index: number) => {
    setBlocks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (title.trim().length < 3) {
      setError('Please enter a title (at least 3 characters).');
      return;
    }
    if (!coverImage.trim()) {
      setError('Please upload or paste a cover image.');
      return;
    }
    setSaving(true);
    try {
      await upsertBlogPost(
        adminHash,
        {
          id: initialPost?.id,
          slug: slugify(slug || title),
          title: title.trim(),
          excerpt: excerpt.trim() || title.trim(),
          category,
          author: author.trim() || 'Probakes Kitchen',
          coverImage: coverImage.trim(),
          readTimeMinutes: computedReadTime,
          publishedAt,
          published,
          featured,
          seoTitle: seoTitle.trim() || title.trim(),
          seoDescription: seoDescription.trim() || excerpt.trim(),
          ctaLabel: ctaLabel.trim() || 'Order Now',
          ctaLink: ctaLink.trim() || '/order',
          postKind,
          eventDate: eventDate.trim(),
          eventLocation: eventLocation.trim(),
          eventHighlights: eventHighlights.trim(),
          gallery: gallery.slice(0, MAX_EVENT_PHOTOS),
          blocks,
        },
        isEditing,
      );
      await onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save post.');
    } finally {
      setSaving(false);
    }
  };

  const categoryNames = Array.from(
    new Set(['Events', ...blogCategories.map((c) => c.name), category]),
  );

  return (
    <form
      onSubmit={(e) => void handleSave(e)}
      className="space-y-6 rounded-2xl border border-plum-border bg-white p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-plum-border">
        <div>
          <h3 className="font-display text-2xl font-bold text-royal-deep">
            {isEditing
              ? postKind === 'event'
                ? 'Edit Event Story'
                : 'Edit Blog Article'
              : postKind === 'event'
                ? 'New Event Story (Up to 10 Photos)'
                : 'New Blog Article'}
          </h3>
          <p className="text-xs text-ink-muted mt-0.5">
            Estimated reading time: {computedReadTime} min · Supports rich writeups &amp; up to 10 event photos
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-plum-border text-xs font-semibold text-ink-muted hover:text-royal"
        >
          <X className="w-4 h-4" />
          Cancel
        </button>
      </div>

      {/* Post Type Switcher: Article vs Event Showcase */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleKindSwitch('article')}
          className={`p-3.5 rounded-xl border text-left transition-colors ${
            postKind === 'article'
              ? 'bg-blush-pop/70 border-royal text-royal-deep'
              : 'bg-white border-plum-border text-ink-muted hover:border-royal/40'
          }`}
        >
          <p className="text-sm font-bold">Blog Article / Guide</p>
          <p className="text-xs opacity-80 mt-0.5">Tips, sizing charts, recipes &amp; stories</p>
        </button>
        <button
          type="button"
          onClick={() => handleKindSwitch('event')}
          className={`p-3.5 rounded-xl border text-left transition-colors ${
            postKind === 'event'
              ? 'bg-royal-deep border-royal-deep text-white'
              : 'bg-white border-plum-border text-ink-muted hover:border-royal/40'
          }`}
        >
          <p className="text-sm font-bold inline-flex items-center gap-1.5">
            <Camera className="w-4 h-4" />
            Event Story (Up to 10 Photos)
          </p>
          <p className={`text-xs mt-0.5 ${postKind === 'event' ? 'text-white/80' : 'opacity-80'}`}>
            Weddings, birthdays &amp; corporate setups with full photo gallery
          </p>
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-royal-deep mb-1">
            {postKind === 'event' ? 'Event Title' : 'Article Title'}
          </label>
          <input
            type="text"
            required
            maxLength={160}
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder={
              postKind === 'event'
                ? "e.g. Tunde & Amaka's 3-Tier Royal Wedding in Victoria Island"
                : 'e.g. Top 5 Birthday Cake Trends in Lagos This Year'
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm focus:outline-none focus:border-royal"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-royal-deep mb-1">URL Slug</label>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm focus:outline-none focus:border-royal"
          />
          <p className="text-[11px] text-ink-muted mt-1">/blog/{slug || 'your-post-slug'}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-royal-deep mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-plum-border text-sm bg-white focus:outline-none focus:border-royal"
            >
              {categoryNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-royal-deep mb-1">Publish Date</label>
            <input
              type="date"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-plum-border text-sm focus:outline-none focus:border-royal"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-royal-deep mb-1">Short Summary</label>
          <textarea
            rows={2}
            required
            maxLength={400}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="One or two inviting sentences shown in cards and Google search snippets."
            className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm focus:outline-none focus:border-royal"
          />
        </div>

        {/* Event Details Panel (shown when Event Story is selected) */}
        {postKind === 'event' && (
          <div className="md:col-span-2 rounded-2xl bg-orchid/60 border border-plum-border p-5 space-y-4">
            <h4 className="font-display text-lg font-bold text-royal-deep flex items-center gap-2">
              <Calendar className="w-4 h-4 text-royal" />
              Event Details &amp; Highlights
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-royal-deep mb-1">
                  Event Date
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  placeholder="e.g. Saturday, Dec 14, 2026"
                  className="w-full px-3.5 py-2 rounded-xl border border-plum-border bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-royal-deep mb-1 inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-royal" />
                  Event Venue / Area
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  placeholder="e.g. Landmark Centre, Victoria Island"
                  className="w-full px-3.5 py-2 rounded-xl border border-plum-border bg-white text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-royal-deep mb-1">
                  Key Highlights (cake tiers, guest count, flavors, treat boxes)
                </label>
                <textarea
                  rows={2}
                  maxLength={400}
                  value={eventHighlights}
                  onChange={(e) => setEventHighlights(e.target.value)}
                  placeholder="e.g. 3-tier red velvet & chocolate cake serving 150 guests, 200 cupcake favors, chilled dessert display."
                  className="w-full px-3.5 py-2 rounded-xl border border-plum-border bg-white text-sm"
                />
              </div>
            </div>
          </div>
        )}

        <div className="md:col-span-2">
          <ImageField
            label="Cover Photo (Upload or HTTPS URL)"
            value={coverImage}
            onChange={setCoverImage}
          />
        </div>
      </div>

      {/* Multi-Photo Event Gallery Uploader (up to 10 compressed photos) */}
      <div className="space-y-3 pt-4 border-t border-plum-border">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="font-display text-lg font-bold text-royal-deep flex items-center gap-2">
              <Camera className="w-4 h-4 text-royal" />
              Event Photo Gallery ({gallery.length}/{MAX_EVENT_PHOTOS})
            </h4>
            <p className="text-xs text-ink-muted">
              Select up to 10 photos at once. Each photo is automatically resized so the whole gallery saves cleanly.
            </p>
          </div>
          <button
            type="button"
            disabled={galleryBusy || gallery.length >= MAX_EVENT_PHOTOS}
            onClick={() => galleryInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-royal text-white text-xs font-semibold hover:bg-royal-dark disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            {galleryBusy ? 'Optimizing...' : `Upload Photos (${MAX_EVENT_PHOTOS - gallery.length} left)`}
          </button>
          <input
            ref={galleryInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => void handleUploadGalleryFiles(e)}
            className="hidden"
          />
        </div>

        {gallery.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {gallery.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-xl border border-plum-border bg-orchid/30 p-2.5 space-y-2"
              >
                <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-white">
                  <img
                    src={item.url}
                    alt={item.caption || `Event photo ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-royal-deep/80 text-white text-[10px] font-bold">
                    #{idx + 1}
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={160}
                  value={item.caption || ''}
                  onChange={(e) =>
                    setGallery((prev) =>
                      prev.map((g, gIdx) => (gIdx === idx ? { ...g, caption: e.target.value } : g)),
                    )
                  }
                  placeholder="Optional caption"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-plum-border bg-white text-xs"
                />
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveGalleryItem(idx, -1)}
                      className="p-1 text-ink-muted hover:text-royal disabled:opacity-30"
                      aria-label="Move photo up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === gallery.length - 1}
                      onClick={() => moveGalleryItem(idx, 1)}
                      className="p-1 text-ink-muted hover:text-royal disabled:opacity-30"
                      aria-label="Move photo down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGallery((prev) => prev.filter((_, gIdx) => gIdx !== idx))}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:underline"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Rich Content Blocks Studio */}
      <div className="space-y-3 pt-4 border-t border-plum-border">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-lg font-bold text-royal-deep">
            {postKind === 'event' ? 'Event Writeup & Story Blocks' : 'Article Content Blocks'}
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { type: 'paragraph', label: 'Paragraph', icon: Type },
                { type: 'heading', label: 'Heading', icon: Heading2 },
                { type: 'quote', label: 'Quote', icon: Quote },
                { type: 'list', label: 'Bullets', icon: List },
                { type: 'image', label: 'Inline Photo', icon: ImageIcon },
              ] as const
            ).map(({ type, label, icon: Icon }) => (
              <button
                key={type}
                type="button"
                onClick={() => setBlocks((prev) => [...prev, createBlock(type)])}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orchid text-royal text-xs font-semibold hover:bg-blush-pop transition-colors"
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {blocks.map((block, idx) => (
            <div
              key={block.id}
              className="rounded-xl border border-plum-border bg-orchid/35 p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-royal">
                  {block.type} block
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveBlock(idx, -1)}
                    disabled={idx === 0}
                    className="p-1 text-ink-muted hover:text-royal disabled:opacity-30"
                    aria-label="Move block up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveBlock(idx, 1)}
                    disabled={idx === blocks.length - 1}
                    className="p-1 text-ink-muted hover:text-royal disabled:opacity-30"
                    aria-label="Move block down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeBlock(idx)}
                    className="p-1 text-ink-muted hover:text-red-600"
                    aria-label="Delete block"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {block.type === 'paragraph' && (
                <textarea
                  rows={3}
                  value={block.text || ''}
                  onChange={(e) => updateBlock(idx, { text: e.target.value })}
                  placeholder="Write your paragraph..."
                  className="w-full px-3 py-2 rounded-lg border border-plum-border bg-white text-sm focus:outline-none focus:border-royal"
                />
              )}

              {block.type === 'heading' && (
                <input
                  type="text"
                  value={block.text || ''}
                  onChange={(e) => updateBlock(idx, { text: e.target.value })}
                  placeholder="Section heading..."
                  className="w-full px-3 py-2 rounded-lg border border-plum-border bg-white text-sm font-semibold focus:outline-none focus:border-royal"
                />
              )}

              {block.type === 'quote' && (
                <textarea
                  rows={2}
                  value={block.text || ''}
                  onChange={(e) => updateBlock(idx, { text: e.target.value })}
                  placeholder="Highlighted pull quote..."
                  className="w-full px-3 py-2 rounded-lg border border-plum-border bg-white text-sm italic focus:outline-none focus:border-royal"
                />
              )}

              {block.type === 'list' && (
                <div className="space-y-2">
                  {(block.items || []).map((item, iIdx) => (
                    <div key={`${block.id}-i-${iIdx}`} className="flex gap-2">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => {
                          const nextItems = [...(block.items || [])];
                          nextItems[iIdx] = e.target.value;
                          updateBlock(idx, { items: nextItems });
                        }}
                        placeholder={`Bullet point ${iIdx + 1}`}
                        className="flex-1 px-3 py-1.5 rounded-lg border border-plum-border bg-white text-sm focus:outline-none focus:border-royal"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateBlock(idx, {
                            items: (block.items || []).filter((_, k) => k !== iIdx),
                          })
                        }
                        className="px-2 text-ink-muted hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      updateBlock(idx, { items: [...(block.items || []), ''] })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-royal hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add bullet
                  </button>
                </div>
              )}

              {block.type === 'image' && (
                <div className="space-y-2">
                  <ImageField
                    label="Inline Blog Photo"
                    value={block.imageUrl || ''}
                    onChange={(imageUrl) => updateBlock(idx, { imageUrl })}
                  />
                  <input
                    type="text"
                    value={block.caption || ''}
                    onChange={(e) => updateBlock(idx, { caption: e.target.value })}
                    placeholder="Optional caption"
                    className="w-full px-3 py-2 rounded-lg border border-plum-border bg-white text-xs focus:outline-none focus:border-royal"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* SEO & Publishing Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-plum-border">
        <div>
          <label className="block text-xs font-semibold text-royal-deep mb-1">
            SEO Title ({seoTitle.length}/120)
          </label>
          <input
            type="text"
            maxLength={120}
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            placeholder={title || 'Google search title'}
            className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm focus:outline-none focus:border-royal"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-royal-deep mb-1">Author Name</label>
          <input
            type="text"
            maxLength={60}
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm focus:outline-none focus:border-royal"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold text-royal-deep mb-1">
            SEO Meta Description ({seoDescription.length}/240)
          </label>
          <textarea
            rows={2}
            maxLength={240}
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            placeholder={excerpt || 'Shown below your title in Google search.'}
            className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm focus:outline-none focus:border-royal"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-royal-deep mb-1">CTA Button Text</label>
          <input
            type="text"
            maxLength={60}
            value={ctaLabel}
            onChange={(e) => setCtaLabel(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm focus:outline-none focus:border-royal"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-royal-deep mb-1">CTA Link</label>
          <select
            value={ctaLink}
            onChange={(e) => setCtaLink(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-plum-border text-sm bg-white focus:outline-none focus:border-royal"
          >
            <option value="/order">Order Now (/order)</option>
            <option value="/builder">Cake Builder (/builder)</option>
            <option value="/gallery">Cake Gallery (/gallery)</option>
            <option value="/treats">Everyday Treats (/treats)</option>
            <option value="/flavors">Flavors (/flavors)</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-plum-border">
        <div className="flex flex-wrap items-center gap-5 text-sm">
          <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-royal-deep">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="w-4 h-4 accent-[#8A00C2]"
            />
            Published (visible live)
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-royal-deep">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="w-4 h-4 accent-[#8A00C2]"
            />
            Featured lead story
          </label>
        </div>

        <div className="flex items-center gap-3">
          {isEditing && slug && (
            <a
              href={`/blog/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-plum-border text-xs font-semibold text-royal-deep hover:bg-orchid"
            >
              <Eye className="w-3.5 h-3.5" />
              View Live
            </a>
          )}
          <button
            type="submit"
            disabled={saving || galleryBusy}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-royal text-white font-semibold text-sm hover:bg-royal-dark disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : postKind === 'event' ? 'Save Event Story' : 'Save Article'}
          </button>
        </div>
      </div>
    </form>
  );
}
