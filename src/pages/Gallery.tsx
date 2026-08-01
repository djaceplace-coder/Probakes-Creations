import { motion } from 'motion/react';
import { useState } from 'react';
import confetti from 'canvas-confetti';
import { X } from 'lucide-react';

const CAKES = [
  { id: 1, type: 'Wedding', img: 'https://images.unsplash.com/photo-1535254973040-607b474cb50d?q=80&w=800', tiers: 3, frosting: 'Vanilla Buttercream', hours: 14 },
  { id: 2, type: 'Birthday', img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=800', tiers: 1, frosting: 'Berry Compote', hours: 4 },
  { id: 3, type: 'Corporate', img: 'https://images.unsplash.com/photo-1557925923-33b2512ea2aa?q=80&w=800', tiers: 2, frosting: 'Dark Chocolate Ganache', hours: 8 },
  { id: 4, type: 'Wedding', img: 'https://images.unsplash.com/photo-1603532648955-039310d9ed75?q=80&w=800', tiers: 4, frosting: 'Fondant & Gold Leaf', hours: 24 },
  { id: 5, type: 'Baby Shower', img: 'https://images.unsplash.com/photo-1562777717-b6aff343b236?q=80&w=800', tiers: 2, frosting: 'Pastel Swirl', hours: 6 },
  { id: 6, type: 'Birthday', img: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?q=80&w=800', tiers: 1, frosting: 'Confetti Buttercream', hours: 5 },
];

const FILTERS = ['All', 'Wedding', 'Birthday', 'Corporate', 'Baby Shower'];

export default function Gallery() {
  const [filter, setFilter] = useState('All');
  const [selectedCake, setSelectedCake] = useState<typeof CAKES[0] | null>(null);

  const filteredCakes = filter === 'All' ? CAKES : CAKES.filter(c => c.type === filter);

  const handleOrder = (cake: typeof CAKES[0]) => {
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#F6DCD4', '#FFF8F0', '#8E2C4B'],
    });

    const message = encodeURIComponent(`Hi Probakes, I saw this exact cake in your gallery [ID #${cake.id} - ${cake.type}]. I want to order one exactly like this.`);
    const whatsappUrl = `https://wa.me/2348034130714?text=${message}`;
    setTimeout(() => window.open(whatsappUrl, '_blank'), 800);
  };

  return (
    <div className="pt-32 pb-20 px-6 max-w-7xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
        <h1 className="text-5xl md:text-7xl font-display text-berry mb-8 tracking-tighter">
          <span className="italic font-light">A Slice</span> of Art
        </h1>
        
        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-4">
          {FILTERS.map(f => (
            <motion.button
              key={f}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFilter(f)}
              className={`px-6 py-3 rounded-full font-body tracking-widest text-sm uppercase transition-colors ${
                filter === f ? 'bg-berry text-buttercream' : 'bg-transparent text-berry border border-berry/20'
              }`}
            >
              {f}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Masonry-style Grid */}
      <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredCakes.map((cake, i) => (
          <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            key={cake.id}
            className="group cursor-none relative rounded-[2rem] overflow-hidden aspect-[3/4]"
            onClick={() => setSelectedCake(cake)}
          >
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
              style={{ backgroundImage: `url(${cake.img})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-berry/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute bottom-0 left-0 p-8 text-buttercream transform translate-y-8 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
              <p className="font-display text-2xl mb-2">{cake.type}</p>
              <p className="font-body text-sm tracking-widest uppercase">View Details</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Modal View */}
      {selectedCake && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-berry/40 backdrop-blur-md"
            onClick={() => setSelectedCake(null)}
          />
          <motion.div 
            layoutId={`cake-${selectedCake.id}`}
            className="relative bg-buttercream w-full max-w-4xl rounded-[2rem] overflow-hidden flex flex-col md:flex-row shadow-2xl z-10"
          >
            <button 
              className="absolute top-6 right-6 z-20 w-10 h-10 bg-white/50 backdrop-blur-sm rounded-full flex items-center justify-center text-berry hover:bg-white transition-colors"
              onClick={() => setSelectedCake(null)}
            >
              <X size={20} />
            </button>
            <div 
              className="w-full md:w-1/2 h-64 md:h-auto bg-cover bg-center"
              style={{ backgroundImage: `url(${selectedCake.img})` }}
            />
            <div className="w-full md:w-1/2 p-10 md:p-16 flex flex-col justify-center">
              <p className="text-berry/60 uppercase tracking-widest text-sm mb-4 font-body">{selectedCake.type} Collection</p>
              <h3 className="text-4xl md:text-5xl font-display text-berry mb-8">Masterpiece #{selectedCake.id}</h3>
              
              <div className="space-y-4 mb-12 font-body text-berry">
                <div className="flex justify-between border-b border-berry/10 pb-4">
                  <span className="opacity-70">Architecture</span>
                  <span className="font-medium">{selectedCake.tiers} Tier{selectedCake.tiers > 1 ? 's' : ''}</span>
                </div>
                <div className="flex justify-between border-b border-berry/10 pb-4">
                  <span className="opacity-70">Exterior</span>
                  <span className="font-medium">{selectedCake.frosting}</span>
                </div>
                <div className="flex justify-between border-b border-berry/10 pb-4">
                  <span className="opacity-70">Craft Time</span>
                  <span className="font-medium">{selectedCake.hours} Hours</span>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleOrder(selectedCake)}
                className="w-full py-5 px-8 bg-berry text-blush rounded-2xl font-display text-2xl"
              >
                I Want This
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
