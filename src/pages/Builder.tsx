import CakeBuilder from '../components/CakeBuilder';

export default function Builder() {
  return (
    <div className="bg-white min-h-screen">
      <section className="bg-gradient-to-b from-orchid to-white border-b border-plum-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal mb-2">
            Interactive Studio
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-royal-deep">
            Custom Cake <span className="font-calligraphy font-normal text-royal">Builder</span>
          </h1>
          <p className="text-base text-ink-muted max-w-xl mx-auto mt-3">
            Preview your tiers, flavors, frosting colors, toppings, and board message in real
            time—then add to your bag or send straight to WhatsApp.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <CakeBuilder />
      </section>
    </div>
  );
}
