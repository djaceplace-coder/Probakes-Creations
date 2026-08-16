import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { ShoppingBag } from 'lucide-react';

const treats = [
  {
    id: 't1',
    name: 'Fluffy Jam Donuts',
    description: 'Box of 6',
    price: '4,000 Naira',
    image: 'https://yzkczaql4gqrzb3c.public.blob.vercel-storage.com/Fluffy%20Jam%20Donuts.jpeg'
  },
  {
    id: 't2',
    name: 'Flaky Rich Meat Pies',
    description: 'Box of 6',
    price: '7,500 Naira',
    image: 'https://yzkczaql4gqrzb3c.public.blob.vercel-storage.com/Flaky%20Rich%20Meat%20Pies.jpeg'
  },
  {
    id: 't3',
    name: 'Soft Rich Bread Rolls',
    description: 'Box of 6',
    price: '7,500 Naira',
    image: 'https://yzkczaql4gqrzb3c.public.blob.vercel-storage.com/Soft%20Rich%20Bread%20Rolls.jpeg'
  },
  {
    id: 't4',
    name: 'Chocolate Coated Donuts',
    description: 'Box of 6',
    price: '6,500 Naira',
    image: 'https://yzkczaql4gqrzb3c.public.blob.vercel-storage.com/Chocolate%20Coated%20Donuts.jpeg'
  },
  {
    id: 't5',
    name: 'Rich Milky Donuts',
    description: 'Box of 6',
    price: '7,500 Naira',
    image: 'https://yzkczaql4gqrzb3c.public.blob.vercel-storage.com/Rich%20Milky%20Donuts.jpeg'
  },
  {
    id: 't6',
    name: 'Yummy Cupcakes',
    description: 'Box of 6',
    price: '9,000 Naira',
    image: 'https://yzkczaql4gqrzb3c.public.blob.vercel-storage.com/Yummy%20Cupcakes.jpeg'
  },
  {
    id: 't7',
    name: 'Mini Small Chops Platter',
    description: 'Platter',
    price: '25,000 Naira',
    image: 'https://yzkczaql4gqrzb3c.public.blob.vercel-storage.com/Mini%20Small%20Chops%20Platter.jpeg'
  },
  {
    id: 't8',
    name: 'Yummy Fruits Salad',
    description: '6 Cups',
    price: '7,500 Naira',
    image: 'https://yzkczaql4gqrzb3c.public.blob.vercel-storage.com/Yummy%20Fruits%20Salad.jpeg'
  },
  {
    id: 't9',
    name: 'Yummy Sausage',
    description: 'Box of 12',
    price: '9,000 Naira',
    image: 'https://yzkczaql4gqrzb3c.public.blob.vercel-storage.com/Yummy%20Sausage.jpeg'
  }
];

function TreatCard({ treat, index }: { treat: typeof treats[0], index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"]
  });

  const y = useTransform(scrollYProgress, [0, 1], ["20%", "-20%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.5, 1, 1, 0.5]);

  const orderTreat = () => {
    const message = encodeURIComponent(`Hi Probakes, I saw the ${treat.name} (${treat.description}) on your website for ${treat.price}. I'd like to place an order!`);
    const whatsappUrl = `https://wa.me/2348034130714?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <motion.div 
      ref={cardRef}
      style={{ opacity }}
      initial={{ opacity: 0, y: 100 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 1, delay: (index % 3) * 0.15, ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex flex-col items-center w-full"
    >
      <div 
        className="w-full aspect-[4/5] overflow-hidden rounded-3xl mb-8 relative cursor-pointer shadow-xl shadow-berry/5" 
        onClick={orderTreat}
      >
        <motion.img 
          style={{ y, scale: 1.15 }}
          src={treat.image} 
          alt={treat.name}
          className="w-full h-full object-cover origin-center group-hover:scale-[1.2] transition-transform duration-[1.5s] ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-berry/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none mix-blend-multiply"></div>
      </div>
      
      <div className="w-full flex flex-col items-center text-center px-4">
        <h3 className="text-3xl md:text-4xl font-display text-berry mb-3 tracking-tight group-hover:text-berry/80 transition-colors duration-300">{treat.name}</h3>
        <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4 font-body tracking-widest uppercase mb-8">
          <span className="text-sm opacity-60 bg-berry/5 px-4 py-1.5 rounded-full">{treat.description}</span>
          <span className="hidden md:inline text-berry/20">•</span>
          <span className="text-lg text-berry font-medium">{treat.price}</span>
        </div>
        <motion.button
          onClick={orderTreat}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-3 bg-berry text-buttercream font-display text-lg tracking-widest px-8 py-4 rounded-full shadow-xl shadow-berry/20 hover:bg-berry/90 transition-colors"
        >
          <ShoppingBag className="w-5 h-5" />
          ORDER VIA WHATSAPP
        </motion.button>
      </div>
    </motion.div>
  );
}

export default function Treats() {
  return (
    <div className="pt-40 pb-32 px-6 max-w-7xl mx-auto overflow-hidden">
      <div className="text-center mb-32 relative">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blush rounded-full blur-[100px] -z-10"
        />
        <motion.h1 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="text-6xl md:text-8xl lg:text-9xl font-display text-berry tracking-tighter mb-8 leading-none"
        >
          <span className="italic font-light block -mb-4">Everyday</span> Indulgence
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 1, ease: "easeOut" }}
          className="text-lg md:text-xl font-body uppercase tracking-[0.3em] opacity-70 max-w-2xl mx-auto"
        >
          Freshly baked goodness, ready to order. Handcrafted daily for your perfect moment.
        </motion.p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-24">
        {treats.map((treat, idx) => (
          <TreatCard key={treat.id} treat={treat} index={idx} />
        ))}
      </div>
    </div>
  );
}
