import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppUrl, formatNaira, logGuestOrderInquiry } from '../lib/catalogService';
import SafeImage from './SafeImage';

export default function CartDrawer() {
  const { items, subtotalNgn, drawerOpen, setDrawerOpen, updateQty, removeItem, clearCart } =
    useCart();
  const { siteConfig } = useCatalog();
  const [deliveryType, setDeliveryType] = useState<'Same-Day Lagos' | 'Nationwide Cold-Chain' | 'Studio Pickup'>('Same-Day Lagos');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [note, setNote] = useState('');
  const [sentNotice, setSentNotice] = useState(false);

  const lines = items.map(
    (item) =>
      `• ${item.quantity}x ${item.name} (${item.subtitle}) — ${formatNaira(item.unitPriceNgn * item.quantity)}`,
  );
  const message = `Hi Probakes Creations! I'd like to place an order:\n\n${lines.join('\n')}\n\nEstimated Total: ${formatNaira(subtotalNgn)}\nDelivery Option: ${deliveryType}${deliveryDate ? `\nPreferred Date: ${deliveryDate}` : ''}${note.trim() ? `\nNotes: ${note.trim()}` : ''}\n\nPlease confirm availability and payment details.`;

  const whatsappUrl = buildWhatsAppUrl(siteConfig.whatsappNumber, message);

  const handleCheckout = () => {
    void logGuestOrderInquiry({
      kind: 'basket',
      itemName: items.length === 1 ? items[0].name : `Order Basket (${items.length} items)`,
      summary: `${items.map((i) => `${i.quantity}x ${i.name}`).join(', ')} | ${deliveryType}${deliveryDate ? ` on ${deliveryDate}` : ''}${note.trim() ? ` | Note: ${note.trim()}` : ''}`,
      priceNgn: subtotalNgn,
      deliveryType,
      deliveryDate: deliveryDate || undefined,
    });
    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 5000);
  };

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Order bag">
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
                <h2 className="font-display text-2xl font-semibold text-royal-deep">Your Order Bag</h2>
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
                <div className="py-20 text-center space-y-3">
                  <ShoppingBag className="w-12 h-12 mx-auto text-royal/30" strokeWidth={1.5} />
                  <p className="font-display text-xl text-royal-deep">Your bag is empty</p>
                  <p className="text-sm text-ink-muted max-w-xs mx-auto">
                    Add cakes, everyday treats, or your custom Cake Builder design to check out directly on WhatsApp.
                  </p>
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
                              aria-label="Decrease quantity"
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
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center text-royal hover:bg-white rounded-r-lg"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-4 pt-3 border-t border-plum-border">
                    <div>
                      <label className="block text-xs font-semibold text-royal-deep mb-2">
                        Delivery Option
                      </label>
                      <div className="grid grid-cols-1 gap-2">
                        {(['Same-Day Lagos', 'Nationwide Cold-Chain', 'Studio Pickup'] as const).map(
                          (opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setDeliveryType(opt)}
                              className={`px-3.5 py-2.5 rounded-xl text-left text-sm font-medium border transition-colors ${
                                deliveryType === opt
                                  ? 'bg-blush-pop border-royal text-royal-deep'
                                  : 'bg-white border-plum-border text-ink-muted hover:border-royal/40'
                              }`}
                            >
                              {opt}
                            </button>
                          ),
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="bag-delivery-date"
                        className="block text-xs font-semibold text-royal-deep mb-1.5"
                      >
                        Preferred Date (optional)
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
                        Cake Note / Allergies (optional)
                      </label>
                      <textarea
                        id="bag-note"
                        rows={2}
                        maxLength={240}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="e.g. Write 'Happy Birthday Zara!' in gold"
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
                  <span className="text-sm text-ink-muted font-medium">Estimated Subtotal</span>
                  <span className="font-display text-2xl font-bold text-royal-deep tabular-nums">
                    {formatNaira(subtotalNgn)}
                  </span>
                </div>
                {sentNotice && (
                  <p className="text-xs font-medium text-royal">
                    WhatsApp opened with your order summary! We reply quickly.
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
                  Send Order to WhatsApp
                </a>
                <button
                  type="button"
                  onClick={clearCart}
                  className="w-full py-2 text-xs font-medium text-ink-muted hover:text-royal transition-colors"
                >
                  Clear Bag
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
