import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { Check, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';
import { useLocation } from 'react-router-dom';

type Flavor = {
  id: string;
  name: string;
  color: string;
  accentColor: string;
};

const FLAVORS: Flavor[] = [
  { id: 'vanilla', name: 'Vanilla Bean', color: '#FFF8F0', accentColor: '#E6DFD7' },
  { id: 'strawberry', name: 'Strawberry Blush', color: '#F6DCD4', accentColor: '#E5C5BC' },
  { id: 'berry', name: 'Wild Berry', color: '#8E2C4B', accentColor: '#75203C' },
  { id: 'chocolate', name: 'Rich Cacao', color: '#5A3A31', accentColor: '#4A2E26' },
  { id: 'matcha', name: 'Kyoto Matcha', color: '#C3D3A6', accentColor: '#ABC088' },
];

const DETAILS = [
  { id: 'gold', name: '24k Gold Flakes' },
  { id: 'acrylic', name: 'Custom Acrylic Topper' },
  { id: 'floral', name: 'Fresh Floral Arrangement' },
];

export default function CakeBuilder() {
  const location = useLocation();
  const baseCake = location.state?.baseCake;

  const [tiers, setTiers] = useState<number>(baseCake?.tiers || 2);
  const [flavorConfigs, setFlavorConfigs] = useState<Flavor[]>([
    FLAVORS[1],
    FLAVORS[0],
    FLAVORS[2],
  ]);
  const [selectedDetails, setSelectedDetails] = useState<string[]>([]);

  const updateTierFlavor = (tierIndex: number, flavor: Flavor) => {
    const newConfigs = [...flavorConfigs];
    newConfigs[tierIndex] = flavor;
    setFlavorConfigs(newConfigs);
  };

  const toggleDetail = (detailId: string) => {
    setSelectedDetails(prev => 
      prev.includes(detailId) ? prev.filter(id => id !== detailId) : [...prev, detailId]
    );
  };

  const handleOrder = () => {
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#F6DCD4', '#FFF8F0', '#8E2C4B'],
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#F6DCD4', '#FFF8F0', '#8E2C4B'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();

    const orderDetails = Array.from({ length: tiers })
      .map((_, i) => `${tiers - i} (Bottom-up): ${flavorConfigs[tiers - 1 - i].name}`)
      .join(', ');
    
    const detailsString = selectedDetails.length > 0 
      ? selectedDetails.map(id => DETAILS.find(d => d.id === id)?.name).join(', ')
      : 'None';
    
    const message = encodeURIComponent(`Hi Probakes, I just designed a cake on your website builder! Here are the specs: 
- Size: ${tiers} Tier${tiers > 1 ? 's' : ''}
- Flavor: ${orderDetails}
- Colors: As per flavors selected
- Extras: ${detailsString}.
${baseCake ? `- Base Inspiration: Gallery Cake #${baseCake.id} (${baseCake.type})` : ''} 
Can we confirm this order for an upcoming date?`);
    const whatsappUrl = `https://wa.me/2348034130714?text=${message}`;

    setTimeout(() => {
      window.open(whatsappUrl, '_blank');
    }, 800);
  };

  return (
    <section className="py-24 px-6 md:px-12 max-w-7xl mx-auto flex flex-col lg:flex-row gap-16 items-start">
      
      {/* Visual Cake Representation */}
      <div className="w-full lg:w-1/2 flex flex-col gap-8">
        
        {baseCake && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full bg-buttercream rounded-3xl p-6 flex gap-6 items-center shadow-lg border border-berry/10"
          >
            <div 
              className="w-24 h-24 rounded-2xl bg-cover bg-center shadow-md flex-shrink-0"
              style={{ backgroundImage: `url(${baseCake.img})` }}
            />
            <div>
              <p className="text-xs font-display tracking-widest uppercase text-berry/60 mb-1">Base Inspiration</p>
              <p className="text-xl font-display text-berry">Masterpiece #{baseCake.id}</p>
              <p className="text-sm font-body text-berry/80">{baseCake.type} Collection</p>
            </div>
          </motion.div>
        )}

        <div className="flex items-end justify-center h-[500px] relative">
          <div className="absolute bottom-0 w-64 h-4 bg-black/10 rounded-full blur-sm" />
        <div className="absolute bottom-2 w-80 h-3 bg-white/40 rounded-full border border-black/5" />
        
        <div className="relative flex flex-col items-center justify-end pb-4 w-full h-full z-10">
          <AnimatePresence>
            {Array.from({ length: tiers }).map((_, i) => {
              // We render bottom-up, so index 0 is bottom tier.
              // Actually DOM flows top down. So we map from top to bottom.
              // Top tier is index `tiers - 1 - i` in the reversed visual order.
              const tierIndex = tiers - 1 - i;
              const flavor = flavorConfigs[tierIndex];
              
              // Width decreases as we go up.
              // Bottom tier (0): 240px, Middle (1): 180px, Top (2): 120px
              const baseWidth = 240;
              const width = baseWidth - (tierIndex * 60);
              const height = 100;

              return (
                <motion.div
                  key={`tier-${tierIndex}`}
                  initial={{ y: -50, opacity: 0, scale: 0.9 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 50, opacity: 0, scale: 0.8 }}
                  transition={{ 
                    type: "spring",
                    stiffness: 200,
                    damping: 15,
                    delay: i * 0.1 
                  }}
                  className="relative flex items-center justify-center -mb-2"
                  style={{ zIndex: 10 - tierIndex }}
                >
                  <svg 
                    width={width} 
                    height={height + 20} 
                    viewBox={`0 0 ${width} ${height + 20}`} 
                    fill="none" 
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    {/* Cake Body */}
                    <path 
                      d={`M0 20 C 0 5, ${width} 5, ${width} 20 V ${height} C ${width} ${height + 15}, 0 ${height + 15}, 0 ${height} Z`} 
                      fill={flavor.color} 
                      stroke={flavor.accentColor}
                      strokeWidth="2"
                    />
                    {/* Top Surface */}
                    <ellipse 
                      cx={width / 2} 
                      cy="20" 
                      rx={width / 2} 
                      ry="15" 
                      fill={flavor.color} 
                      stroke={flavor.accentColor}
                      strokeWidth="2"
                    />
                    
                    {/* Icing Drips */}
                    <path
                      d={`M0 20 Q 15 40 30 20 Q 45 35 60 20 Q ${width/2} 45 ${width - 60} 20 Q ${width - 30} 35 ${width - 15} 20 Q ${width} 35 ${width} 20`}
                      fill={flavor.accentColor}
                      opacity="0.3"
                    />
                  </svg>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
        </div>
      </div>

      {/* Builder Controls */}
      <div className="w-full lg:w-1/2 flex flex-col space-y-12">
        <div>
          <h2 className="text-5xl font-display text-berry mb-4">Craft Your Masterpiece</h2>
          <p className="text-lg font-body text-berry/70">
            Select your tiers, blend your favorite flavors, and watch your creation come to life.
          </p>
        </div>

        {/* Tier Selection */}
        <div className="space-y-4">
          <h3 className="font-display text-xl text-berry uppercase tracking-widest text-sm">Number of Tiers</h3>
          <div className="flex gap-4">
            {[1, 2, 3].map((num) => (
              <motion.button
                key={`tier-btn-${num}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.9, transition: { type: 'spring', stiffness: 400, damping: 10 } }}
                onClick={() => setTiers(num)}
                className={cn(
                  "w-16 h-16 rounded-2xl flex items-center justify-center font-display text-2xl border-2 transition-colors",
                  tiers === num 
                    ? "bg-berry text-buttercream border-berry" 
                    : "bg-transparent text-berry border-berry/20 hover:border-berry/50"
                )}
              >
                {num}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Flavor Selection Per Tier */}
        <div className="space-y-8">
          {Array.from({ length: tiers }).map((_, i) => {
            const tierIndex = tiers - 1 - i;
            return (
              <div key={`flavor-select-${tierIndex}`} className="space-y-4">
                <h3 className="font-display text-xl text-berry uppercase tracking-widest text-sm">
                  {tiers === 1 ? 'Cake Flavor' : `Tier ${tierIndex + 1} Flavor`}
                </h3>
                <div className="flex flex-wrap gap-3">
                  {FLAVORS.map((flavor) => {
                    const isSelected = flavorConfigs[tierIndex].id === flavor.id;
                    return (
                      <motion.button
                        key={flavor.id}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.9, transition: { type: 'spring', stiffness: 400, damping: 10 } }}
                        onClick={() => updateTierFlavor(tierIndex, flavor)}
                        className={cn(
                          "px-4 py-2 rounded-full border-2 flex items-center gap-2 font-body text-sm font-medium transition-all",
                          isSelected
                            ? "border-berry shadow-sm"
                            : "border-transparent hover:border-berry/20"
                        )}
                        style={{
                          backgroundColor: flavor.color,
                          color: flavor.id === 'chocolate' || flavor.id === 'berry' ? '#FFF8F0' : '#8E2C4B',
                        }}
                      >
                        {isSelected && <Check size={14} />}
                        {flavor.name}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Details & Toppers Selection */}
        <div className="space-y-4">
          <h3 className="font-display text-xl text-berry uppercase tracking-widest text-sm">Toppers & Details</h3>
          <div className="flex flex-col gap-3">
            {DETAILS.map(detail => {
              const isSelected = selectedDetails.includes(detail.id);
              return (
                <motion.button
                  key={detail.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => toggleDetail(detail.id)}
                  className={cn(
                    "w-full px-6 py-4 rounded-2xl border-2 flex items-center justify-between font-body text-sm font-medium transition-all",
                    isSelected
                      ? "border-berry bg-berry/5 text-berry shadow-sm"
                      : "border-transparent bg-white hover:border-berry/20 text-berry/80"
                  )}
                >
                  {detail.name}
                  <div className={cn("w-6 h-6 rounded-full border flex items-center justify-center transition-colors", isSelected ? "bg-berry border-berry text-white" : "border-berry/30")}>
                    {isSelected && <Check size={14} />}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Checkout Button */}
        <div className="pt-8">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95, transition: { type: 'spring', stiffness: 400, damping: 10 } }}
            onClick={handleOrder}
            className="w-full py-5 px-8 bg-berry text-blush rounded-2xl font-display text-2xl relative overflow-hidden group shadow-lg shadow-berry/20"
          >
            <span className="relative z-10">Calculate Estimate</span>
            <div className="absolute inset-0 bg-white/20 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
          </motion.button>
        </div>

      </div>
    </section>
  );
}
