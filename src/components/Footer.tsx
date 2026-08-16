import { motion } from 'motion/react';

export default function Footer() {
  return (
    <footer className="relative bg-berry text-blush py-24 overflow-hidden mt-32">
      <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="w-full"
        >
          <h2 className="text-5xl md:text-8xl lg:text-[12rem] font-display uppercase tracking-tighter leading-none mb-12 opacity-90">
            PROBAKES
          </h2>
          
          <div className="flex flex-col md:flex-row justify-between items-center w-full border-t border-blush/20 pt-8 gap-6 font-body text-sm tracking-widest uppercase">
            <p className="md:flex-1 text-center md:text-left">© {new Date().getFullYear()} Probakes Creations.</p>
            <div className="md:flex-1 text-center flex flex-col items-center justify-center">
              <span className="text-[10px] tracking-[0.3em] opacity-60 mb-1">IMAGINED BY</span>
              <span className="font-display text-2xl tracking-normal normal-case italic opacity-90">Junestudio</span>
            </div>
            <div className="flex gap-6 md:flex-1 justify-center md:justify-end">
              <a href="mailto:info@probakescreations.com.ng" className="hover:text-white transition-colors">info@probakescreations.com.ng</a>
              <a href="#" className="hover:text-white transition-colors">Instagram</a>
              <a 
                href={`https://wa.me/2348034130714?text=${encodeURIComponent("Hi Probakes, I'm reaching out directly from your website to order a cake.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Abstract Background Elements in Footer */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-10 flex items-center justify-center">
        <motion.svg
            width="100%"
            height="100%"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
          >
            <motion.ellipse
              cx="50"
              cy="150"
              rx="80"
              ry="100"
              fill="#FFF8F0"
              initial={{ scale: 0.8 }}
              whileInView={{ scale: 1 }}
              transition={{ duration: 2, ease: "easeOut" }}
            />
        </motion.svg>
      </div>
    </footer>
  );
}
