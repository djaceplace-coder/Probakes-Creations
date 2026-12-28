import { useEffect, useState } from 'react';
import { Megaphone, Save, Sparkles } from 'lucide-react';
import ImageField from './ImageField';
import type { SiteConfig } from '../../data/cakes';
import { updateSiteConfigAdmin } from '../../lib/catalogService';

interface AdminPromosManagerProps {
  adminHash: string;
  siteConfig: SiteConfig;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onError: (err: unknown, fallback?: string) => void;
}

export default function AdminPromosManager({
  adminHash,
  siteConfig,
  onRefresh,
  onNotify,
  onError,
}: AdminPromosManagerProps) {
  const [draft, setDraft] = useState<SiteConfig>(siteConfig);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(siteConfig);
  }, [siteConfig]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateSiteConfigAdmin(adminHash, draft);
      await onRefresh();
      onNotify('Promo banner & event popup settings saved.');
    } catch (err) {
      onError(err, 'Could not save promo settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSave(e)} className="space-y-6">
      {/* Top Promo Ticker Banner */}
      <div className="rounded-2xl bg-white border border-plum-border p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-plum-border pb-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-royal-deep flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-royal" />
              Top Promo Ticker Banner
            </h2>
            <p className="text-sm text-ink-muted">
              Shows a slim announcement bar at the very top of every visitor page. Starts OFF until
              you switch it ON and publish.
            </p>
          </div>
          <label className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-plum-border bg-orchid/60 text-sm font-semibold text-royal-deep cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={Boolean(draft.promoTickerEnabled)}
              onChange={(e) => setDraft({ ...draft, promoTickerEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#8A00C2]"
            />
            {draft.promoTickerEnabled ? 'Banner LIVE' : 'Banner OFF'}
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-royal-deep mb-1">
              Banner Message
            </label>
            <input
              type="text"
              maxLength={220}
              placeholder="e.g. Valentine's cake pre-orders are now open — book early for same-day Lagos delivery!"
              value={draft.promoTickerText || ''}
              onChange={(e) => setDraft({ ...draft, promoTickerText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-royal-deep mb-1">
              Optional Button Label
            </label>
            <input
              type="text"
              maxLength={40}
              placeholder="e.g. Order Now"
              value={draft.promoTickerLinkLabel || ''}
              onChange={(e) => setDraft({ ...draft, promoTickerLinkLabel: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-royal-deep mb-1">
              Optional Link (/order, /blog, or https://...)
            </label>
            <input
              type="text"
              maxLength={160}
              placeholder="/order"
              value={draft.promoTickerLinkUrl || ''}
              onChange={(e) => setDraft({ ...draft, promoTickerLinkUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
            />
          </div>
        </div>

        {draft.promoTickerText?.trim() && (
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
              Live Preview
            </p>
            <div className="rounded-xl bg-royal-deep text-white px-4 py-2.5 flex items-center justify-center gap-2.5 text-xs">
              <Megaphone className="w-3.5 h-3.5 text-frosting shrink-0" />
              <span className="truncate">{draft.promoTickerText}</span>
              {draft.promoTickerLinkLabel?.trim() && (
                <span className="px-2 py-0.5 rounded-md bg-frosting text-royal-deep font-semibold shrink-0">
                  {draft.promoTickerLinkLabel}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Event Popup Modal */}
      <div className="rounded-2xl bg-white border border-plum-border p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-plum-border pb-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-royal-deep flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-royal" />
              Event Popup Announcement
            </h2>
            <p className="text-sm text-ink-muted">
              Opens a dismissible announcement card for visitors when you launch a pop-up, promo,
              or special event. Disabled by default so nothing appears until you publish.
            </p>
          </div>
          <label className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-plum-border bg-orchid/60 text-sm font-semibold text-royal-deep cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={Boolean(draft.eventPopupEnabled)}
              onChange={(e) => setDraft({ ...draft, eventPopupEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#8A00C2]"
            />
            {draft.eventPopupEnabled ? 'Popup LIVE' : 'Popup OFF'}
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-royal-deep mb-1">
              Small Eyebrow Label
            </label>
            <input
              type="text"
              maxLength={40}
              placeholder="e.g. Special Event"
              value={draft.eventPopupEyebrow || ''}
              onChange={(e) => setDraft({ ...draft, eventPopupEyebrow: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-royal-deep mb-1">
              Popup Title
            </label>
            <input
              type="text"
              maxLength={100}
              placeholder="e.g. Join Our Lagos Tasting Weekend"
              value={draft.eventPopupTitle || ''}
              onChange={(e) => setDraft({ ...draft, eventPopupTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-royal-deep mb-1">
              Short Event Details
            </label>
            <textarea
              rows={3}
              maxLength={400}
              placeholder="Share the date, offer, or quick message visitors should see..."
              value={draft.eventPopupBody || ''}
              onChange={(e) => setDraft({ ...draft, eventPopupBody: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-royal-deep mb-1">
              Optional Button Label
            </label>
            <input
              type="text"
              maxLength={40}
              placeholder="e.g. Read Event Details"
              value={draft.eventPopupCtaLabel || ''}
              onChange={(e) => setDraft({ ...draft, eventPopupCtaLabel: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-royal-deep mb-1">
              Optional Button Link (/blog, /order, or https://...)
            </label>
            <input
              type="text"
              maxLength={160}
              placeholder="/blog"
              value={draft.eventPopupCtaLink || ''}
              onChange={(e) => setDraft({ ...draft, eventPopupCtaLink: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <ImageField
              label="Optional Event Photo / Flyer"
              value={draft.eventPopupImage || ''}
              onChange={(eventPopupImage) => setDraft({ ...draft, eventPopupImage })}
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-royal text-white text-sm font-semibold hover:bg-royal-dark transition-colors disabled:opacity-60"
      >
        <Save className="w-4 h-4" />
        {saving ? 'Saving...' : 'Save Promo & Popup Settings'}
      </button>
    </form>
  );
}
