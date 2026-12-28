import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppUrl, formatNaira, logGuestOrderInquiry } from '../lib/catalogService';
import SafeImage from './SafeImage';

const DELIVERY_CHOICES = [
  { id: 'Same-Day Lagos', label: 'Deliver in Lagos (same-day available)' },
  { id: 'Outside Lagos (Chilled Box)', label: 'Send outside Lagos (cold-packed box)' },
  { id: 'Pick It Up Myself', label: "I'll pick it up from the shop" },
] as const;

type DeliveryChoice = (typeof DELIVERY_CHOICES)[number]['id'];

export default function CartDrawer() {
  const navigate = useNavigate();
  const { items, totalCount, subtotalNgn, drawerOpen, setDrawerOpen, updateQty, removeItem, clearCart } =
    useCart();
  const { siteConfig } = useCatalog();
  const [deliveryType, setDeliveryType] = useState<DeliveryChoice>('Same-Day Lagos');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [note, setNote] = useState('');
  const [sentNotice, setSentNotice] = useState(false);

  const lines = items.map(
    (item, idx) =>
      `${idx + 1}. ${item.quantity}x ${item.name} (${item.subtitle}) — ${formatNaira(item.unitPriceNgn * item.quantity)}`,
  );
  const message = `Hi Probakes Creations! I would like to order:\n\n${lines.join('\n')}\n\nTotal items: ${totalCount}\nEstimated total: ${formatNaira(subtotalNgn)}\nHow to get it: ${deliveryType}${deliveryDate ? `\nDate needed: ${deliveryDate}` : ''}${note.trim() ? `\nExtra note: ${note.trim()}` : ''}\n\nPlease let me know if everything is available and how to pay.`;

  const whatsappUrl = buildWhatsAppUrl(siteConfig.whatsappNumber, message);

  const handleAddMore = (path = '/order') => {
    setDrawerOpen(false);
    navigate(path);
  };

  const handleCheckout = () => {
    void logGuestOrderInquiry({
      kind: 'basket',
      itemName: items.length === 1 ? items[0].name : `Order Bag (${items.length} items)`,
      summary: `${items.map((i) => `${i.quantity}x ${i.name}`).join(', ')} | ${deliveryType}${deliveryDate ? ` on ${deliveryDate}` : ''}${note.trim() ? ` | Note: ${note.trim()}` : ''}`,
      priceNgn: subtotalNgn,
      deliveryType,
      deliveryDate: deliveryDate || undefined,
    });
    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 6000);
  };

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Your shopping bag"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-royal-deep/45 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-plum-border">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-royal" />
                <div>
                  <h2 className="font-display text-2xl font-semibold text-royal-deep leading-tight">
                    Your Order Bag
                  </h2>
                  <p className="text-xs text-ink-muted">
                    {totalCount === 0
                      ? 'Pick cakes or treats to get started'
                      : `${totalCount} ${totalCount === 1 ? 'item' : 'items'} ready to send on WhatsApp`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close order bag"
                className="w-10 h-10 rounded-full flex items-center justify-center text-ink-muted hover:bg-orchid hover:text-royal transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {items.length === 0 ? (
                <div className="py-16 text-center space-y-5">
                  <ShoppingBag className="w-12 h-12 mx-auto text-royal/30" strokeWidth={1.5} />
                  <div className="space-y-2">
                    <p className="font-display text-xl text-royal-deep">Your bag is empty</p>
                    <p className="text-sm text-ink-muted max-w-xs mx-auto leading-relaxed">
                      Tap any cake, donut box, or custom design to add it here. When you&apos;re done shopping, send everything together in one WhatsApp message.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2.5 max-w-xs mx-auto pt-2">
                    <button
                      type="button"
                      onClick={() => handleAddMore('/order')}
                      className="w-full py-3 px-5 rounded-xl bg-royal text-white font-semibold text-sm hover:bg-royal-dark transition-colors"
                    >
                      Browse Menu &amp; Add Items
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddMore('/treats')}
                        className="py-2.5 px-4 rounded-xl border border-plum-border text-royal-deep text-xs font-semibold hover:bg-orchid transition-colors"
                      >
                        Everyday Treats
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddMore('/gallery')}
                        className="py-2.5 px-4 rounded-xl border border-plum-border text-royal-deep text-xs font-semibold hover:bg-orchid transition-colors"
                      >
                        Cake Designs
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-plum-border">
                    {items.map((item) => (
                      <div key={item.id} className="py-4 flex gap-4 items-start">
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-orchid shrink-0">
                          <SafeImage
                            src={item.image || ''}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-sm text-royal-deep truncate">
                            {item.name}
                          </h3>
                          <p className="text-xs text-ink-muted line-clamp-2 mt-0.5">{item.subtitle}</p>
                          <p className="text-sm font-semibold text-royal tabular-nums mt-1.5">
                            {formatNaira(item.unitPriceNgn * item.quantity)}
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="text-ink-muted hover:text-royal p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <div className="flex items-center border border-plum-border rounded-lg bg-orchid/60">
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, -1)}
                              aria-label="Take one away"
                              className="w-7 h-7 flex items-center justify-center text-royal hover:bg-white rounded-l-lg"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold tabular-nums text-ink">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, 1)}
                              aria-label="Add one more"
                              className="w-7 h-7 flex items-center justify-center text-royal hover:bg-white rounded-r-lg"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Quick "Add More Items" strip so shoppers keep filling one bag */}
                  <div className="p-3.5 rounded-2xl bg-blush-pop/70 border border-frosting/40 space-y-2.5">
                    <p className="text-xs font-semibold text-royal-deep">
                      Want to add something else to this order?
                    </p>
                    <button
                      type="button"
                      onClick={() => handleAddMore('/order')}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white border border-royal/30 text-royal font-semibold text-sm hover:bg-orchid transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Add More Items
                    </button>
                    <div className="flex items-center justify-center gap-3 text-xs font-medium text-royal/80">
                      <button
                        type="button"
                        onClick={() => handleAddMore('/gallery')}
                        className="hover:underline"
                      >
                        + Cakes
                      </button>
                      <span>•</span>
                      <button
                        type="button"
                        onClick={() => handleAddMore('/treats')}
                        className="hover:underline"
                      >
                        + Treats
                      </button>
                      <span>•</span>
                      <button
                        type="button"
                        onClick={() => handleAddMore('/builder')}
                        className="hover:underline"
                      >
                        + Custom Cake
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4 pt-3 border-t border-plum-border">
                    <div>
                      <label className="block text-xs font-semibold text-royal-deep mb-2">
                        How would you like to get your order?
                      </label>
                      <div className="grid grid-cols-1 gap-2">
                        {DELIVERY_CHOICES.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setDeliveryType(opt.id)}
                            className={`px-3.5 py-2.5 rounded-xl text-left text-sm font-medium border transition-colors ${
                              deliveryType === opt.id
                                ? 'bg-blush-pop border-royal text-royal-deep'
                                : 'bg-white border-plum-border text-ink-muted hover:border-royal/40'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="bag-delivery-date"
                        className="block text-xs font-semibold text-royal-deep mb-1.5"
                      >
                        When do you need it? (optional)
                      </label>
                      <input
                        id="bag-delivery-date"
                        type="date"
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border bg-white text-sm text-ink focus:outline-none focus:border-royal"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="bag-note"
                        className="block text-xs font-semibold text-royal-deep mb-1.5"
                      >
                        Anything we should know? (optional)
                      </label>
                      <textarea
                        id="bag-note"
                        rows={2}
                        maxLength={240}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="e.g. Write 'Happy Birthday Zara!', no nuts please"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-plum-border bg-white text-sm text-ink focus:outline-none focus:border-royal resize-none"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            {items.length > 0 && (
              <div className="px-6 py-5 border-t border-plum-border bg-orchid/60 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-ink-muted font-medium">
                    Total (before delivery fee)
                  </span>
                  <span className="font-display text-2xl font-bold text-royal-deep tabular-nums">
                    {formatNaira(subtotalNgn)}
                  </span>
                </div>
                {sentNotice && (
                  <p className="text-xs font-medium text-royal">
                    WhatsApp opened with all {totalCount} items in your bag! We&apos;ll confirm everything there.
                  </p>
                )}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleCheckout}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-royal text-white font-semibold text-sm hover:bg-royal-dark transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Send All {totalCount} {totalCount === 1 ? 'Item' : 'Items'} to WhatsApp
                </a>
                <button
                  type="button"
                  onClick={clearCart}
                  className="w-full py-2 text-xs font-medium text-ink-muted hover:text-royal transition-colors"
                >
                  Empty Bag
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
