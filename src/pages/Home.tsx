import Hero from '../components/Hero';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Star, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CAKES } from '../data/cakes';

function GalleryShuffle() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % CAKES.length);
    }, 4000); // Shuffle every 4 seconds
    return () => clearInterval(timer);
  }, []);

  const currentCake = CAKES[currentIndex];

  return (
    <div className="group relative overflow-hidden rounded-3xl aspect-square md:aspect-[4/3] bg-berry flex flex-col items-center justify-center p-8">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentCake.id}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.5, ease: "easeInOut" }}
          className="absolute inset-0 bg-cover bg-center origin-center"
          style={{ backgroundImage: `url(${currentCake.img})` }}
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-t from-berry/90 via-berry/30 to-transparent" />
      
      <div className="absolute inset-0 p-8 md:p-12 flex flex-col justify-end text-buttercream z-10">
        <h3 className="text-3xl md:text-5xl font-display mb-4">The Gallery</h3>
        <p className="text-lg opacity-80 mb-8 max-w-sm">
          Dynamic inspiration. Customize this exact {currentCake.type} cake or explore the full portfolio.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={(e) => {
              e.preventDefault();
              navigate('/builder', { state: { baseCake: currentCake } });
            }}
            className="px-6 py-3 bg-buttercream text-berry rounded-full font-display text-lg flex items-center justify-center gap-2"
          >
            <Sparkles size={18} />
            Customize & Order
          </motion.button>
          
          <Link 
            to="/gallery" 
            className="px-6 py-3 bg-transparent border border-buttercream text-buttercream rounded-full font-display text-lg flex items-center justify-center hover:bg-buttercream/10 transition-colors"
          >
            View All
          </Link>
        </div>
      </div>
    </div>
  );
}

// Subcomponents for the Landing Page sections
function SameDayPromise() {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const target = new Date();
      target.setHours(12, 0, 0, 0);
      if (now > target) {
        target.setDate(target.getDate() + 1);
      }
      const diff = target.getTime() - now.getTime();
      const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft(`${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="py-24 px-6 bg-blush text-berry text-center">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <Clock className="w-12 h-12 mx-auto mb-6 opacity-80" />
          <h2 className="text-4xl md:text-6xl font-display mb-6 tracking-tighter">
            <span className="italic font-light">Order</span> Before 12PM. Celebrate Tonight.
          </h2>
          <div className="text-5xl md:text-7xl font-body font-light tabular-nums tracking-widest">{timeLeft}</div>
          <p className="mt-6 text-lg opacity-80 uppercase tracking-widest mb-10">Until Same-Day Delivery Cutoff</p>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              const message = encodeURIComponent("Hi! I'm on your website and need a same-day delivery emergency cake. What flavors are available for immediate dispatch?");
              window.open(`https://wa.me/2348034130714?text=${message}`, '_blank');
            }}
            className="px-8 py-4 bg-berry text-buttercream rounded-full font-display text-xl shadow-xl shadow-berry/20"
          >
            Request Emergency Cake
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}

function SectionLink({ to, title, description, image }: { to: string, title: string, description: string, image: string }) {
  return (
    <Link to={to} className="group block relative overflow-hidden rounded-3xl aspect-square md:aspect-[4/3] bg-buttercream/50">
      <motion.div 
        className="absolute inset-0 bg-cover bg-center origin-center transition-transform duration-1000 group-hover:scale-105"
        style={{ backgroundImage: `url(${image})` }}
      />
      <div className="absolute inset-0 bg-berry/20 group-hover:bg-berry/40 transition-colors duration-500" />
      
      {/* Decorative SVG Piping on hover */}
      <svg className="absolute inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)] pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" viewBox="0 0 100 100" preserveAspectRatio="none">
        <motion.rect 
          x="2" y="2" width="96" height="96" rx="4"
          fill="none" stroke="#FFF8F0" strokeWidth="1" strokeDasharray="4 4"
          initial={{ pathLength: 0 }}
          whileHover={{ pathLength: 1 }}
          transition={{ duration: 1, ease: "easeInOut" }}
        />
      </svg>

      <div className="absolute inset-0 p-8 md:p-12 flex flex-col justify-end text-buttercream">
        <h3 className="text-3xl md:text-5xl font-display mb-4 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">{title}</h3>
        <p className="text-lg opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 delay-100">{description}</p>
        
        <div className="absolute top-8 right-8 w-12 h-12 bg-buttercream text-berry rounded-full flex items-center justify-center transform scale-0 group-hover:scale-100 transition-transform duration-500 delay-200">
          <ArrowRight className="w-5 h-5" />
        </div>
      </div>
    </Link>
  );
}

function Testimonials() {
  const reviews = [
    { text: "The most beautiful cake I have ever seen. Tasted even better.", author: "Sarah L." },
    { text: "Ordered at 10 AM, delivered to my office by 4 PM. Unbelievable.", author: "Michael T." },
    { text: "The interactive builder is so fun, and the result was identical!", author: "Jessica R." },
  ];

  return (
    <section className="py-32 px-6 bg-buttercream text-berry overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-5xl md:text-7xl font-display mb-16 text-center">Sweet Words</h2>
        <div className="flex flex-wrap md:flex-nowrap gap-6 md:gap-12">
          {reviews.map((review, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, scale: 0.8, y: 50 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 100, damping: 20, delay: i * 0.2 }}
              className="w-full md:w-1/3 bg-white p-8 md:p-12 rounded-[2.5rem] shadow-xl shadow-berry/5 relative"
            >
              <div className="absolute -top-6 -left-6 w-12 h-12 bg-berry text-blush rounded-full flex items-center justify-center">
                <Star className="w-5 h-5 fill-current" />
              </div>
              <p className="text-xl md:text-2xl font-body leading-relaxed mb-8">"{review.text}"</p>
              <p className="font-display tracking-widest uppercase text-sm opacity-60">— {review.author}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <SameDayPromise />
      
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          <div className="md:col-span-2">
            <SectionLink 
              to="/builder" 
              title="The Cake Builder" 
              description="Design your masterpiece tier by tier with our signature interactive experience."
              image="https://images.unsplash.com/photo-1621303837174-89787a7d4729?q=80&w=1600"
            />
          </div>
          <GalleryShuffle />
          <SectionLink 
            to="/flavors" 
            title="Flavors & Fillings" 
            description="Discover what makes the inside just as special as the outside."
            image="https://images.unsplash.com/photo-1614707267537-b85aaf00c4b7?q=80&w=800"
          />
          <div className="md:col-span-2">
            <SectionLink 
              to="/treats" 
              title="Everyday Treats" 
              description="Freshly baked goodness, from Fluffy Jam Donuts to Meat Pies."
              image="https://yzkczaql4gqrzb3c.public.blob.vercel-storage.com/Fluffy%20Jam%20Donuts.jpeg"
            />
          </div>
          <div className="md:col-span-2">
            <SectionLink 
              to="/delivery" 
              title="Diaspora & Nationwide" 
              description="Not in Lagos? We've still got you covered with premium cold-chain delivery."
              image="https://images.unsplash.com/photo-1625938146369-adc83368bda7?q=80&w=1600"
            />
          </div>
        </div>
      </section>

      <Testimonials />
    </>
  );
}
