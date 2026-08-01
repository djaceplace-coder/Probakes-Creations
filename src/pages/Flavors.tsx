import { motion } from 'motion/react';
import { Leaf, Info } from 'lucide-react';

export default function Flavors() {
  return (
    <div className="pt-32 pb-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-24 text-center">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl font-display text-berry tracking-tighter"
        >
          <span className="italic font-light">What's on the Inside</span> Counts
        </motion.h1>
      </div>

      {/* The Sponge - Parallax */}
      <section className="relative h-screen flex items-center justify-center mb-32">
        <motion.div 
          className="absolute inset-0 z-0 bg-cover bg-fixed bg-center"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1614707267537-b85aaf00c4b7?q=80&w=2000)' }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 0.5 }}
          viewport={{ once: true }}
        />
        <div className="absolute inset-0 bg-buttercream/50 z-0" />
        <div className="relative z-10 text-center px-6">
          <h2 className="text-6xl md:text-8xl font-display text-berry mb-8">The Sponge</h2>
          <p className="text-xl md:text-2xl font-body text-berry/80 max-w-2xl mx-auto">
            Our signature crumb is famously moist, utilizing premium European butter, Madagascar vanilla, and a meticulous creaming process that ensures a velvet-like texture in every single bite.
          </p>
        </div>
      </section>

      {/* Premium Fillings - Bento Grid */}
      <section className="max-w-7xl mx-auto px-6 mb-32">
        <h2 className="text-4xl md:text-5xl font-display text-berry mb-16 text-center">Premium Fillings</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: 'Dark Ganache', desc: '70% Valrhona chocolate, heavy cream, sea salt.', color: '#4A2E26' },
            { name: 'Berry Compote', desc: 'Slow-roasted strawberries, raspberries, touch of lemon.', color: '#8E2C4B' },
            { name: 'Lemon Curd', desc: 'Tart, bright, and incredibly smooth.', color: '#E5C5BC' },
          ].map((filling, i) => (
            <motion.div 
              key={filling.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative rounded-3xl p-8 overflow-hidden group h-80 flex flex-col justify-end"
              style={{ backgroundColor: filling.color }}
            >
              {/* Liquid fill hover effect */}
              <div className="absolute inset-0 bg-black/20 transform translate-y-full group-hover:translate-y-0 transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]" />
              <div className="relative z-10 text-buttercream">
                <h3 className="text-3xl font-display mb-2">{filling.name}</h3>
                <p className="font-body text-sm opacity-80">{filling.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Dietary Options */}
      <section className="max-w-4xl mx-auto px-6 mb-32 text-center">
        <div className="bg-blush/30 rounded-[3rem] p-12 md:p-24 border border-berry/10 relative overflow-hidden">
          <Leaf className="absolute -top-10 -right-10 w-48 h-48 text-berry/5 opacity-50 rotate-45" />
          <h2 className="text-4xl font-display text-berry mb-8">Dietary Preferences</h2>
          <p className="text-lg font-body text-berry/80 mb-12 max-w-xl mx-auto">
            We believe everyone deserves a masterpiece. We offer specialized formulations that compromise on allergens, never on taste.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-6">
            <div className="bg-buttercream px-8 py-4 rounded-2xl flex items-center gap-4 text-berry font-display text-xl shadow-sm">
              <Info size={20} /> Vegan Available
            </div>
            <div className="bg-buttercream px-8 py-4 rounded-2xl flex items-center gap-4 text-berry font-display text-xl shadow-sm">
              <Info size={20} /> Gluten-Free Available
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
