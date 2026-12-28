import { useState } from 'react';
import { Eye, EyeOff, LayoutTemplate, Pencil, Plus, Trash2 } from 'lucide-react';
import ImageField from './ImageField';
import type {
  CategoryItem,
  CustomSection,
  SectionLayout,
  SectionTargetPage,
  SectionTheme,
} from '../../data/cakes';
import { removeSection, upsertSection } from '../../lib/catalogService';

interface AdminSectionsManagerProps {
  adminHash: string;
  sections: CustomSection[];
  categories: CategoryItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onError: (err: unknown, fallback?: string) => void;
  onOpenCategories: () => void;
}

const PAGE_OPTIONS: { value: SectionTargetPage; label: string }[] = [
  { value: 'home', label: 'Home Page (/)' },
  { value: 'order', label: 'Order Now (/order)' },
  { value: 'treats', label: 'Everyday Treats (/treats)' },
  { value: 'gallery', label: 'Cake Gallery (/gallery)' },
  { value: 'builder', label: 'Cake Builder (/builder)' },
  { value: 'flavors', label: 'Flavors (/flavors)' },
  { value: 'delivery', label: 'Delivery & Map (/delivery)' },
  { value: 'blog', label: 'Blog & Events (/blog)' },
];

const LAYOUT_OPTIONS: { value: SectionLayout; label: string; hint: string }[] = [
  { value: 'highlight', label: 'Centered Highlight', hint: 'Clean headline, story & CTA' },
  { value: 'banner', label: 'Promo Banner', hint: 'Wide horizontal announcement strip' },
  { value: 'split', label: 'Photo + Text Split', hint: 'Two-column editorial showcase' },
  { value: 'cards', label: 'Live Category Cards', hint: 'Pulls products or posts from a category' },
];

const THEME_OPTIONS: { value: SectionTheme; label: string }[] = [
  { value: 'white', label: 'Crisp White' },
  { value: 'orchid', label: 'Soft Orchid' },
  { value: 'blush', label: 'Blush Pink' },
  { value: 'royal', label: 'Deep Royal Plum' },
];

function createEmptySection(count: number): Omit<CustomSection, 'id'> & { id?: string } {
  return {
    targetPage: 'home',
    layout: 'banner',
    theme: 'blush',
    eyebrow: 'New Feature',
    heading: '',
    body: '',
    imageUrl: '',
    ctaLabel: 'Order Now',
    ctaLink: '/order',
    categoryFilter: '',
    sortOrder: count + 1,
    published: true,
  };
}

export default function AdminSectionsManager({
  adminHash,
  sections,
  categories,
  onRefresh,
  onNotify,
  onError,
  onOpenCategories,
}: AdminSectionsManagerProps) {
  const [editing, setEditing] = useState<(Omit<CustomSection, 'id'> & { id?: string }) | null>(null);
  const [isExisting, setIsExisting] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.heading.trim().length < 2) {
      onError(new Error('Please enter a section heading.'));
      return;
    }
    setBusy(true);
    try {
      await upsertSection(adminHash, editing, isExisting);
      setEditing(null);
      await onRefresh();
      onNotify('Storefront section saved and published to your live site infrastructure.');
    } catch (err) {
      onError(err, 'Could not save section.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-plum-border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-royal-deep flex items-center gap-2">
            <LayoutTemplate className="w-5 h-5 text-royal" />
            Page Sections Builder ({sections.length})
          </h2>
          <p className="text-sm text-ink-muted">
            Create new sections on any page—styled automatically in Probakes colors and fonts. Link a section to any category to show live cakes, treats, or blog posts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCategories}
            className="px-4 py-2.5 rounded-xl border border-plum-border text-xs font-semibold text-royal-deep hover:bg-orchid"
          >
            Manage Categories
          </button>
          <button
            type="button"
            onClick={() => {
              setIsExisting(false);
              setEditing(createEmptySection(sections.length));
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-royal text-white text-xs font-semibold hover:bg-royal-dark"
          >
            <Plus className="w-4 h-4" />
            New Section
          </button>
        </div>
      </div>

      {editing && (
        <form
          onSubmit={(e) => void handleSave(e)}
          className="rounded-2xl bg-white border border-plum-border p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-bold text-royal-deep">
              {isExisting ? 'Edit Storefront Section' : 'Create New Storefront Section'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-xs font-semibold text-ink-muted hover:text-royal"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-royal-deep mb-1">
                Which Page?
              </label>
              <select
                value={editing.targetPage}
                onChange={(e) =>
                  setEditing({ ...editing, targetPage: e.target.value as SectionTargetPage })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm bg-white"
              >
                {PAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-royal-deep mb-1">
                Section Style
              </label>
              <select
                value={editing.layout}
                onChange={(e) =>
                  setEditing({ ...editing, layout: e.target.value as SectionLayout })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm bg-white"
              >
                {LAYOUT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label} — {opt.hint}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-royal-deep mb-1">
                Color Theme
              </label>
              <select
                value={editing.theme}
                onChange={(e) =>
                  setEditing({ ...editing, theme: e.target.value as SectionTheme })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm bg-white"
              >
                {THEME_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-royal-deep mb-1">
                Small Top Label (optional)
              </label>
              <input
                type="text"
                maxLength={60}
                placeholder="e.g. Weekend Special"
                value={editing.eyebrow || ''}
                onChange={(e) => setEditing({ ...editing, eyebrow: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-royal-deep mb-1">
                Order Number (lower shows first)
              </label>
              <input
                type="number"
                min={0}
                max={1000}
                value={editing.sortOrder}
                onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-royal-deep mb-1">
                Section Heading
              </label>
              <input
                required
                type="text"
                maxLength={120}
                placeholder="e.g. Corporate Event Dessert Tables in Lagos"
                value={editing.heading}
                onChange={(e) => setEditing({ ...editing, heading: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-royal-deep mb-1">
                Description Text
              </label>
              <textarea
                required
                rows={3}
                maxLength={600}
                placeholder="Write a clear, inviting message for visitors..."
                value={editing.body}
                onChange={(e) => setEditing({ ...editing, body: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-royal-deep mb-1">
                Button Text (optional)
              </label>
              <input
                type="text"
                maxLength={50}
                placeholder="e.g. View Menu"
                value={editing.ctaLabel || ''}
                onChange={(e) => setEditing({ ...editing, ctaLabel: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-royal-deep mb-1">
                Button Link (optional)
              </label>
              <input
                type="text"
                maxLength={120}
                placeholder="/order, /blog, or https://..."
                value={editing.ctaLink || ''}
                onChange={(e) => setEditing({ ...editing, ctaLink: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
              />
            </div>

            {editing.layout === 'cards' && (
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-royal-deep mb-1">
                  Pull Live Items From Category
                </label>
                <select
                  value={editing.categoryFilter || ''}
                  onChange={(e) => setEditing({ ...editing, categoryFilter: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm bg-white"
                >
                  <option value="">None (show text &amp; optional photo)</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name} ({cat.scope})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="md:col-span-2">
              <ImageField
                label="Section Photo (optional, great for Split layout)"
                value={editing.imageUrl || ''}
                onChange={(imageUrl) => setEditing({ ...editing, imageUrl })}
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm font-medium text-royal-deep">
            <input
              type="checkbox"
              checked={editing.published}
              onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
              className="w-4 h-4 accent-[#8A00C2]"
            />
            Show this section on the live website right now
          </label>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={busy}
              className="px-6 py-2.5 rounded-xl bg-royal text-white text-sm font-semibold hover:bg-royal-dark disabled:opacity-60"
            >
              {busy ? 'Saving...' : 'Save Section'}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-5 py-2.5 rounded-xl border border-plum-border text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {sections.length === 0 && !editing ? (
        <div className="rounded-2xl bg-white border border-plum-border p-10 text-center space-y-3">
          <LayoutTemplate className="w-10 h-10 text-royal/35 mx-auto" strokeWidth={1.5} />
          <p className="font-display text-xl text-royal-deep">No custom sections yet</p>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            Add promotional banners, new category showcases, or event callouts to any page—they automatically inherit the Probakes look and mobile layout.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sections
            .slice()
            .sort((a, b) => a.sortOrder - b.sortOrder)
            .map((sec) => (
              <div
                key={sec.id}
                className="rounded-2xl bg-white border border-plum-border p-5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-ink-muted capitalize">
                      Page: <span className="font-semibold text-royal">{sec.targetPage}</span> · {sec.layout} · {sec.theme} · #{sec.sortOrder}
                    </p>
                    <h3 className="font-display text-lg font-bold text-royal-deep mt-1">
                      {sec.heading}
                    </h3>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                      sec.published
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {sec.published ? 'Live' : 'Hidden'}
                  </span>
                </div>
                <p className="text-xs text-ink-muted line-clamp-2">{sec.body}</p>
                <div className="mt-auto pt-2 flex items-center gap-3 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setIsExisting(true);
                      setEditing({ ...sec });
                    }}
                    className="inline-flex items-center gap-1 text-royal hover:underline"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await upsertSection(adminHash, { ...sec, published: !sec.published }, true);
                        await onRefresh();
                        onNotify(sec.published ? 'Section hidden.' : 'Section is now live!');
                      } catch (err) {
                        onError(err);
                      }
                    }}
                    className="inline-flex items-center gap-1 text-ink-muted hover:text-royal"
                  >
                    {sec.published ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" /> Hide
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" /> Show
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await removeSection(adminHash, sec.id);
                        await onRefresh();
                        onNotify('Section removed.');
                      } catch (err) {
                        onError(err);
                      }
                    }}
                    className="inline-flex items-center gap-1 text-red-600 hover:underline ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
