import CakeBuilder from '../components/CakeBuilder';
import { motion } from 'motion/react';

export default function Builder() {
  return (
    <div className="pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6 mb-16 text-center">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl font-display text-berry tracking-tighter"
        >
          <span className="italic font-light">Design</span> Your Masterpiece
        </motion.h1>
      </div>
      <CakeBuilder />
    </div>
  );
}
