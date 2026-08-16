import { useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import Cursor from './Cursor';
import Footer from './Footer';
import { motion } from 'motion/react';
import { MessageCircle } from 'lucide-react';

export default function Layout() {
  const location = useLocation();

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, [location.pathname]); // Re-initialize or handle scroll on navigation if needed

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="bg-noise min-h-screen selection:bg-blush selection:text-berry flex flex-col font-body">
      <Cursor />
      
      {/* Navigation Header */}
      <header className="fixed top-0 left-0 w-full z-40 px-4 md:px-8 py-4 md:py-6 pointer-events-none">
        <div className="max-w-7xl mx-auto flex justify-between items-center w-full pointer-events-auto">
          
          {/* Mobile Back Button (Left side, only on mobile when not on home) */}
          <div className="flex md:hidden flex-1 justify-start">
            {location.pathname !== '/' && (
              <Link 
                to="/" 
                className="flex items-center gap-1 text-[10px] tracking-widest uppercase hover:opacity-70 text-berry bg-berry/10 border border-berry/20 px-3 py-2 rounded-full transition-all"
              >
                <span className="text-sm leading-none">&larr;</span> Back
              </Link>
            )}
          </div>

          {/* Logo (Centered on mobile, Left on desktop) */}
          <Link to="/" className="flex items-center justify-center font-display text-2xl md:text-3xl tracking-tight text-berry hover:opacity-70 transition-opacity flex-shrink-0">
            PROBAKES
          </Link>

          {/* Mobile Right Spacer (to keep logo perfectly centered on mobile if back button is present) */}
          <div className="flex md:hidden flex-1 justify-end"></div>

          {/* Desktop Nav (Right side) */}
          <nav className="hidden md:flex flex-1 justify-end items-center gap-8 text-sm tracking-widest uppercase text-berry">
            <Link to="/gallery" className="hover:opacity-70 transition-opacity">Gallery</Link>
            <Link to="/treats" className="hover:opacity-70 transition-opacity">Treats</Link>
            <Link to="/builder" className="hover:opacity-70 transition-opacity">Builder</Link>
            <Link to="/flavors" className="hover:opacity-70 transition-opacity">Flavors</Link>
            <Link to="/delivery" className="hover:opacity-70 transition-opacity">Delivery</Link>
            
            {/* Desktop Back to Home */}
            {location.pathname !== '/' && (
              <Link 
                to="/" 
                className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase hover:bg-berry hover:text-buttercream transition-colors border border-berry px-5 py-2.5 rounded-full ml-4"
              >
                Home <span className="text-lg leading-none">&rarr;</span>
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />

      {/* Global Floating Action Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          const message = encodeURIComponent("Hi Probakes, I'm reaching out directly from your website to order a cake.");
          window.open(`https://wa.me/2348034130714?text=${message}`, '_blank');
        }}
        className="fixed bottom-8 right-8 z-50 w-16 h-16 bg-berry text-blush rounded-full flex items-center justify-center shadow-2xl shadow-berry/30 hover:bg-berry/90 transition-colors"
      >
        <MessageCircle size={28} />
      </motion.button>
    </div>
  );
}
