import { Link } from 'react-router-dom';
import { ArrowRight, Leaf } from 'lucide-react';
import SafeImage from '../components/SafeImage';
import { useCatalog } from '../context/CatalogContext';
import { BRAND_ASSETS, DIETARY_OPTIONS } from '../data/cakes';

export default function Flavors() {
  const { spongeFlavors, fillingFlavors } = useCatalog();

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-gradient-to-b from-orchid to-white border-b border-plum-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal">
              Inside Every Slice
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-royal-deep">
              Flavors &amp;{' '}
              <span className="font-calligraphy font-normal text-royal">Fillings</span>
            </h1>
            <p className="text-base text-ink-muted leading-relaxed">
              We bake from scratch using European cultured butter, real Madagascar vanilla bean,
              70% dark chocolate, and slow-roasted berry compote. Zero harsh artificial essence.
            </p>
            <Link
              to="/builder"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-royal text-white font-semibold text-sm hover:bg-royal-dark transition-colors mt-2"
            >
              Pair Flavors in Cake Builder
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="lg:col-span-6 rounded-3xl overflow-hidden aspect-[16/10] bg-orchid border border-plum-border shadow-lg shadow-royal/10">
            <SafeImage
              src={BRAND_ASSETS.blogIngredients}
              alt="Fresh baking ingredients including berries, cocoa, vanilla, and butter"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
        <section>
          <h2 className="font-display text-3xl font-bold text-royal-deep mb-6">
            Signature Sponge Flavors
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {spongeFlavors.map((flavor) => (
              <div
                key={flavor.id}
                className="rounded-2xl border border-plum-border bg-white p-6 flex items-start gap-4"
              >
                <span
                  className="w-12 h-12 rounded-2xl border border-plum-border shrink-0 shadow-xs"
                  style={{ backgroundColor: flavor.color }}
                />
                <div>
                  <h3 className="font-display text-xl font-semibold text-royal-deep">
                    {flavor.name}
                  </h3>
                  <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                    {flavor.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="font-display text-3xl font-bold text-royal-deep mb-6">
            Velvety Fillings
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {fillingFlavors.map((filling) => (
              <div
                key={filling.id}
                className="rounded-2xl border border-plum-border bg-blush-pop/50 p-6 space-y-3"
              >
                <span
                  className="w-10 h-10 rounded-full border border-plum-border block"
                  style={{ backgroundColor: filling.color }}
                />
                <h3 className="font-display text-xl font-semibold text-royal-deep">
                  {filling.name}
                </h3>
                <p className="text-sm text-ink-muted leading-relaxed">
                  {filling.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-orchid border border-plum-border p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-royal font-semibold text-sm">
              <Leaf className="w-4 h-4" />
              Dietary Accommodations
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-royal-deep">
              Baked so everyone gets a slice
            </h2>
            <p className="text-sm text-ink-muted">
              {DIETARY_OPTIONS.join(' · ')}. Mention any allergies when confirming your order on
              WhatsApp.
            </p>
          </div>
          <Link
            to="/order"
            className="px-6 py-3 rounded-xl bg-royal text-white font-semibold text-sm hover:bg-royal-dark transition-colors shrink-0"
          >
            Order Now
          </Link>
        </section>
      </div>
    </div>
  );
}
