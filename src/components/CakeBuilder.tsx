import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, MessageCircle, ShoppingBag, Sparkles } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { BRAND_ASSETS, BUILDER_DETAILS } from '../data/cakes';
import { buildWhatsAppUrl, formatNaira, logGuestOrderInquiry } from '../lib/catalogService';

const SIZE_OPTIONS = [
  { id: '6in', label: '6" Petite', serves: '10–14 slices', addNgn: 0 },
  { id: '8in', label: '8" Classic', serves: '18–24 slices', addNgn: 14000 },
  { id: '10in', label: '10" Celebration', serves: '28–36 slices', addNgn: 28000 },
];

export default function CakeBuilder() {
  const [searchParams] = useSearchParams();
  const baseCakeRef = searchParams.get('base') || '';
  const initialTiers = Math.min(3, Math.max(1, Number(searchParams.get('tiers')) || 2));

  const { spongeFlavors, fillingFlavors, siteConfig } = useCatalog();
  const { addItem } = useCart();

  const [tiers, setTiers] = useState<number>(initialTiers);
  const [sizeId, setSizeId] = useState<string>('8in');
  const [selectedSpongeId, setSelectedSpongeId] = useState<string>(
    spongeFlavors[0]?.id || 'vanilla',
  );
  const [selectedFillingId, setSelectedFillingId] = useState<string>(
    fillingFlavors[0]?.id || 'dark-ganache',
  );
  const [frostingColor, setFrostingColor] = useState<string>('#FFF0FC');
  const [selectedExtras, setSelectedExtras] = useState<string[]>(['drip']);
  const [inscription, setInscription] = useState<string>('Happy Birthday!');
  const [eventDate, setEventDate] = useState<string>('');
  const [sentNotice, setSentNotice] = useState<boolean>(false);

  const activeSponge =
    spongeFlavors.find((f) => f.id === selectedSpongeId) || spongeFlavors[0];
  const activeFilling =
    fillingFlavors.find((f) => f.id === selectedFillingId) || fillingFlavors[0];
  const activeSize =
    SIZE_OPTIONS.find((s) => s.id === sizeId) || SIZE_OPTIONS[1];

  const frostingSwatches = [
    { name: 'Blush Frosting', hex: '#FFF0FC' },
    { name: 'Vanilla Silk', hex: '#FFFDF7' },
    { name: 'Frosting Pink', hex: '#FF8EF5' },
    { name: 'Royal Lilac', hex: '#D8A8FF' },
    { name: 'Royal Purple', hex: '#8A00C2' },
    { name: 'Rich Cocoa', hex: '#5A3428' },
  ];

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const estimatedPriceNgn = useMemo(() => {
    const base = 32000 + (tiers - 1) * 32000 + activeSize.addNgn;
    const extrasCost = selectedExtras.reduce((sum, id) => {
      const found = BUILDER_DETAILS.find((d) => d.id === id);
      return sum + (found?.priceNgn || 0);
    }, 0);
    return base + extrasCost;
  }, [tiers, activeSize, selectedExtras]);

  const extrasLabels = selectedExtras
    .map((id) => BUILDER_DETAILS.find((d) => d.id === id)?.name)
    .filter((v): v is string => Boolean(v));

  const specSummary = `${tiers} Tier(s) · ${activeSize.label} (${activeSize.serves}) · ${activeSponge?.name || 'Vanilla'} Sponge · ${activeFilling?.name || 'Ganache'} Filling${extrasLabels.length ? ` · Extras: ${extrasLabels.join(', ')}` : ''}${inscription.trim() ? ` · Inscription: "${inscription.trim()}"` : ''}${baseCakeRef ? ` · Inspired by ${baseCakeRef}` : ''}`;

  const whatsappMessage = `Hi ${siteConfig.businessName}! I designed a custom cake in the Builder:\n\n• Structure: ${tiers} Tier(s) — ${activeSize.label} (${activeSize.serves})\n• Sponge Flavor: ${activeSponge?.name || 'Vanilla'}\n• Filling: ${activeFilling?.name || 'Classic'}\n• Frosting Tone: ${frostingSwatches.find((s) => s.hex === frostingColor)?.name || frostingColor}\n• Extras: ${extrasLabels.length ? extrasLabels.join(', ') : 'None'}\n• Board Inscription: ${inscription.trim() || 'None'}${eventDate ? `\n• Event Date: ${eventDate}` : ''}${baseCakeRef ? `\n• Reference Design: ${baseCakeRef}` : ''}\n\nEstimated Total: ${formatNaira(estimatedPriceNgn)}\nPlease confirm availability and quote!`;

  const whatsappUrl = buildWhatsAppUrl(siteConfig.whatsappNumber, whatsappMessage);

  const handleAddToBag = () => {
    addItem({
      id: `custom-${tiers}-${sizeId}-${selectedSpongeId}-${selectedFillingId}-${selectedExtras.join('')}`,
      kind: 'custom_cake',
      name: `Custom ${tiers}-Tier Cake`,
      subtitle: `${activeSize.label} · ${activeSponge?.name || 'Vanilla'} & ${activeFilling?.name || 'Ganache'}`,
      unitPriceNgn: estimatedPriceNgn,
      image: BRAND_ASSETS.builderStudio,
    });
  };

  const handleSendWhatsApp = () => {
    void logGuestOrderInquiry({
      kind: 'custom_cake',
      itemName: `Custom ${tiers}-Tier ${activeSponge?.name || ''} Cake`,
      summary: specSummary,
      tiers,
      quantityLabel: activeSize.serves,
      priceNgn: estimatedPriceNgn,
      deliveryDate: eventDate || undefined,
      baseCakeRef: baseCakeRef || undefined,
    });
    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 5000);
  };

  const hasDrip = selectedExtras.includes('drip');
  const hasGold = selectedExtras.includes('gold');
  const hasAcrylic = selectedExtras.includes('acrylic');
  const hasFloral = selectedExtras.includes('floral');

  const isDarkFrosting = frostingColor === '#8A00C2' || frostingColor === '#5A3428';
  const dripColor = frostingColor === '#8A00C2' ? '#FF55F0' : '#8A00C2';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Live Interactive Cake Preview */}
      <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-3xl border border-plum-border bg-gradient-to-b from-orchid/80 via-blush-pop/40 to-white p-6 sm:p-8 flex flex-col items-center">
        <div className="w-full flex items-center justify-between text-xs font-medium text-ink-muted mb-4">
          <span>Live Preview</span>
          <span>{tiers} {tiers === 1 ? 'Tier' : 'Tiers'} · {activeSize.serves}</span>
        </div>

        <div className="w-full max-w-[320px] aspect-square flex items-center justify-center">
          <svg
            viewBox="0 0 320 320"
            className="w-full h-full drop-shadow-xl"
            role="img"
            aria-label={`Custom ${tiers}-tier cake preview with ${activeSponge?.name || 'vanilla'} sponge`}
          >
            {/* Acrylic Topper */}
            {hasAcrylic && (
              <g transform="translate(160, 42)">
                <rect x="-1.5" y="18" width="3" height="58" rx="1.5" fill="#C714B8" />
                <text
                  x="0"
                  y="14"
                  textAnchor="middle"
                  fill="#8A00C2"
                  fontFamily="Playfair Display, Georgia, serif"
                  fontStyle="italic"
                  fontWeight="700"
                  fontSize="18"
                >
                  Celebrate!
                </text>
              </g>
            )}

            {/* Tier 3 (Top) */}
            {tiers >= 3 && (
              <g>
                <rect
                  x="112"
                  y="78"
                  width="96"
                  height="52"
                  rx="10"
                  fill={frostingColor}
                  stroke={isDarkFrosting ? '#35094A' : '#E8D5F7'}
                  strokeWidth="2"
                />
                <rect
                  x="112"
                  y="100"
                  width="96"
                  height="7"
                  fill={activeSponge?.color || '#FFFDF7'}
                  opacity="0.45"
                />
                {hasDrip && (
                  <path
                    d="M112 88 Q122 104 130 90 Q140 112 150 92 Q160 106 170 90 Q180 110 190 92 Q199 102 208 88 L208 78 Q160 72 112 78 Z"
                    fill={dripColor}
                  />
                )}
                {hasGold && (
                  <g fill="#F5B82E">
                    <circle cx="132" cy="116" r="2.8" />
                    <circle cx="152" cy="108" r="2.2" />
                    <circle cx="176" cy="118" r="3" />
                    <circle cx="192" cy="104" r="2" />
                  </g>
                )}
              </g>
            )}

            {/* Tier 2 (Middle) */}
            {tiers >= 2 && (
              <g>
                <rect
                  x="84"
                  y={tiers === 3 ? 128 : 114}
                  width="152"
                  height="64"
                  rx="12"
                  fill={frostingColor}
                  stroke={isDarkFrosting ? '#35094A' : '#E8D5F7'}
                  strokeWidth="2"
                />
                <rect
                  x="84"
                  y={tiers === 3 ? 156 : 142}
                  width="152"
                  height="8"
                  fill={activeFilling?.color || '#8A00C2'}
                  opacity="0.35"
                />
                {hasDrip && (
                  <path
                    d={`M84 ${tiers === 3 ? 138 : 124} Q98 ${tiers === 3 ? 158 : 144} 112 ${tiers === 3 ? 140 : 126} Q128 ${tiers === 3 ? 168 : 154} 142 ${tiers === 3 ? 140 : 126} Q160 ${tiers === 3 ? 160 : 146} 178 ${tiers === 3 ? 140 : 126} Q194 ${tiers === 3 ? 166 : 152} 210 ${tiers === 3 ? 140 : 126} Q224 ${tiers === 3 ? 156 : 142} 236 ${tiers === 3 ? 138 : 124} L236 ${tiers === 3 ? 128 : 114} Q160 ${tiers === 3 ? 122 : 108} 84 ${tiers === 3 ? 128 : 114} Z`}
                    fill={dripColor}
                  />
                )}
                {hasGold && (
                  <g fill="#F5B82E">
                    <circle cx="106" cy={tiers === 3 ? 172 : 158} r="3" />
                    <circle cx="136" cy={tiers === 3 ? 164 : 150} r="2.4" />
                    <circle cx="182" cy={tiers === 3 ? 174 : 160} r="3.2" />
                    <circle cx="212" cy={tiers === 3 ? 162 : 148} r="2.5" />
                  </g>
                )}
              </g>
            )}

            {/* Tier 1 (Bottom) */}
            <g>
              <rect
                x="56"
                y={tiers === 3 ? 190 : tiers === 2 ? 176 : 152}
                width="208"
                height="78"
                rx="14"
                fill={frostingColor}
                stroke={isDarkFrosting ? '#35094A' : '#E8D5F7'}
                strokeWidth="2"
              />
              <rect
                x="56"
                y={tiers === 3 ? 226 : tiers === 2 ? 212 : 188}
                width="208"
                height="10"
                fill={activeSponge?.color || '#FFFDF7'}
                opacity="0.4"
              />
              {hasDrip && (
                <path
                  d={`M56 ${tiers === 3 ? 202 : tiers === 2 ? 188 : 164} Q74 ${tiers === 3 ? 228 : tiers === 2 ? 214 : 190} 92 ${tiers === 3 ? 204 : tiers === 2 ? 190 : 166} Q116 ${tiers === 3 ? 236 : tiers === 2 ? 222 : 198} 138 ${tiers === 3 ? 206 : tiers === 2 ? 192 : 168} Q160 ${tiers === 3 ? 226 : tiers === 2 ? 212 : 188} 184 ${tiers === 3 ? 206 : tiers === 2 ? 192 : 168} Q206 ${tiers === 3 ? 234 : tiers === 2 ? 220 : 196} 228 ${tiers === 3 ? 204 : tiers === 2 ? 190 : 166} Q246 ${tiers === 3 ? 222 : tiers === 2 ? 208 : 184} 264 ${tiers === 3 ? 202 : tiers === 2 ? 188 : 164} L264 ${tiers === 3 ? 190 : tiers === 2 ? 176 : 152} Q160 ${tiers === 3 ? 184 : tiers === 2 ? 170 : 146} 56 ${tiers === 3 ? 190 : tiers === 2 ? 176 : 152} Z`}
                  fill={dripColor}
                />
              )}
              {hasGold && (
                <g fill="#F5B82E">
                  <circle cx="88" cy={tiers === 3 ? 248 : tiers === 2 ? 234 : 210} r="3.4" />
                  <circle cx="124" cy={tiers === 3 ? 236 : tiers === 2 ? 222 : 198} r="2.6" />
                  <circle cx="164" cy={tiers === 3 ? 250 : tiers === 2 ? 236 : 212} r="3" />
                  <circle cx="204" cy={tiers === 3 ? 238 : tiers === 2 ? 224 : 200} r="3.5" />
                  <circle cx="238" cy={tiers === 3 ? 248 : tiers === 2 ? 234 : 210} r="2.5" />
                </g>
              )}
              {hasFloral && (
                <g>
                  <circle cx="82" cy={tiers === 3 ? 190 : tiers === 2 ? 176 : 152} r="10" fill="#FF55F0" />
                  <circle cx="96" cy={tiers === 3 ? 184 : tiers === 2 ? 170 : 146} r="8" fill="#8A00C2" />
                  <circle cx="70" cy={tiers === 3 ? 196 : tiers === 2 ? 182 : 158} r="7" fill="#FFCCF9" />
                  <circle cx="238" cy={tiers === 3 ? 258 : tiers === 2 ? 244 : 220} r="9" fill="#FF55F0" />
                  <circle cx="252" cy={tiers === 3 ? 252 : tiers === 2 ? 238 : 214} r="7" fill="#8A00C2" />
                </g>
              )}
            </g>

            {/* Cake Board & Inscription */}
            <ellipse cx="160" cy="272" rx="134" ry="20" fill="#FFFFFF" stroke="#E8D5F7" strokeWidth="2.5" />
            <text
              x="160"
              y="277"
              textAnchor="middle"
              fill="#680094"
              fontFamily="Playfair Display, Georgia, serif"
              fontStyle="italic"
              fontSize="12.5"
              fontWeight="600"
            >
              {(inscription || '').slice(0, 26)}
            </text>
          </svg>
        </div>

        <div className="w-full mt-4 pt-5 border-t border-plum-border space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs text-ink-muted">Estimated Total</p>
              <p className="font-display text-3xl font-bold text-royal-deep tabular-nums">
                {formatNaira(estimatedPriceNgn)}
              </p>
            </div>
            <p className="text-xs text-ink-muted text-right max-w-[140px]">
              Final quote confirmed on WhatsApp
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleSendWhatsApp}
              className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-royal text-white font-semibold text-sm hover:bg-royal-dark transition-colors shadow-md shadow-royal/20"
            >
              <MessageCircle className="w-4 h-4" />
              Send Specs to WhatsApp
            </a>
            <button
              type="button"
              onClick={handleAddToBag}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-white border border-plum-border text-royal-deep font-semibold text-sm hover:bg-blush-pop transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-royal" />
              Add Custom Cake to Bag
            </button>
          </div>
          {sentNotice && (
            <p className="text-xs font-medium text-royal text-center">
              Specs opened in WhatsApp! We&apos;ll confirm your slot shortly.
            </p>
          )}
        </div>
      </div>

      {/* Step-by-Step Controls */}
      <div className="lg:col-span-7 space-y-8">
        {baseCakeRef && (
          <div className="rounded-2xl bg-blush-pop border border-plum-border px-5 py-3.5 text-sm text-royal-deep flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-royal shrink-0" />
            <span>Customizing based on gallery design <strong>{baseCakeRef}</strong>.</span>
          </div>
        )}

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-royal-deep">1. Choose Tiers &amp; Size</h2>
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTiers(t)}
                className={`py-3.5 px-4 rounded-2xl border text-center transition-all ${
                  tiers === t
                    ? 'bg-royal border-royal text-white shadow-md shadow-royal/20'
                    : 'bg-white border-plum-border text-royal-deep hover:border-royal/40'
                }`}
              >
                <p className="font-display text-xl font-bold">{t}</p>
                <p className={`text-xs ${tiers === t ? 'text-white/85' : 'text-ink-muted'}`}>
                  {t === 1 ? 'Single Tier' : `${t} Tiers`}
                </p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {SIZE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSizeId(opt.id)}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  sizeId === opt.id
                    ? 'bg-blush-pop border-royal text-royal-deep'
                    : 'bg-white border-plum-border text-ink-muted hover:border-royal/40'
                }`}
              >
                <p className="text-sm font-semibold text-royal-deep">{opt.label}</p>
                <p className="text-xs mt-0.5">{opt.serves}</p>
                {opt.addNgn > 0 && (
                  <p className="text-xs font-semibold text-royal mt-1 tabular-nums">
                    +{formatNaira(opt.addNgn)}
                  </p>
                )}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-royal-deep">2. Sponge Flavor</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {spongeFlavors.map((flavor) => {
              const selected = flavor.id === activeSponge?.id;
              return (
                <button
                  key={flavor.id}
                  type="button"
                  onClick={() => setSelectedSpongeId(flavor.id)}
                  className={`p-3.5 rounded-2xl border flex items-start gap-3 text-left transition-all ${
                    selected
                      ? 'bg-blush-pop border-royal'
                      : 'bg-white border-plum-border hover:border-royal/40'
                  }`}
                >
                  <span
                    className="w-9 h-9 rounded-full border border-plum-border shrink-0"
                    style={{ backgroundColor: flavor.color }}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-royal-deep flex items-center gap-1.5">
                      {flavor.name}
                      {selected && <Check className="w-3.5 h-3.5 text-royal" />}
                    </p>
                    <p className="text-xs text-ink-muted line-clamp-2 mt-0.5">
                      {flavor.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-royal-deep">3. Filling &amp; Frosting Tone</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {fillingFlavors.map((filling) => {
              const selected = filling.id === activeFilling?.id;
              return (
                <button
                  key={filling.id}
                  type="button"
                  onClick={() => setSelectedFillingId(filling.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all ${
                    selected
                      ? 'bg-blush-pop border-royal'
                      : 'bg-white border-plum-border hover:border-royal/40'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span
                      className="w-4 h-4 rounded-full border border-plum-border"
                      style={{ backgroundColor: filling.color }}
                    />
                    <span className="text-sm font-semibold text-royal-deep">{filling.name}</span>
                  </div>
                  <p className="text-xs text-ink-muted line-clamp-2">{filling.description}</p>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            {frostingSwatches.map((swatch) => (
              <button
                key={swatch.hex}
                type="button"
                onClick={() => setFrostingColor(swatch.hex)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-semibold transition-all ${
                  frostingColor === swatch.hex
                    ? 'border-royal bg-orchid text-royal-deep shadow-xs'
                    : 'border-plum-border bg-white text-ink-muted hover:border-royal/40'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full border border-black/10"
                  style={{ backgroundColor: swatch.hex }}
                />
                {swatch.name}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold text-royal-deep">4. Luxury Toppers &amp; Finishes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BUILDER_DETAILS.map((extra) => {
              const checked = selectedExtras.includes(extra.id);
              return (
                <button
                  key={extra.id}
                  type="button"
                  onClick={() => toggleExtra(extra.id)}
                  className={`p-4 rounded-2xl border flex items-center justify-between text-left transition-all ${
                    checked
                      ? 'bg-blush-pop border-royal text-royal-deep'
                      : 'bg-white border-plum-border text-ink-muted hover:border-royal/40'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-royal-deep">{extra.name}</p>
                    <p className="text-xs text-royal font-semibold tabular-nums mt-0.5">
                      +{formatNaira(extra.priceNgn)}
                    </p>
                  </div>
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                      checked
                        ? 'bg-royal border-royal text-white'
                        : 'border-plum-border bg-white'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cake-inscription" className="block text-sm font-semibold text-royal-deep mb-1.5">
              5. Cake Board Inscription
            </label>
            <input
              id="cake-inscription"
              type="text"
              maxLength={32}
              value={inscription}
              onChange={(e) => setInscription(e.target.value)}
              placeholder="Happy Birthday Zara!"
              className="w-full px-4 py-3 rounded-xl border border-plum-border bg-white text-sm text-ink focus:outline-none focus:border-royal"
            />
          </div>
          <div>
            <label htmlFor="cake-event-date" className="block text-sm font-semibold text-royal-deep mb-1.5">
              Preferred Celebration Date
            </label>
            <input
              id="cake-event-date"
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-plum-border bg-white text-sm text-ink focus:outline-none focus:border-royal"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
