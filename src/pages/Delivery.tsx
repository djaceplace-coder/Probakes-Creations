import { motion } from 'motion/react';
import { Truck, Package, ShieldCheck, ChevronDown } from 'lucide-react';
import { useState } from 'react';

function FAQItem({ question, answer }: { question: string, answer: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-berry/10">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-8 flex justify-between items-center text-left focus:outline-none"
      >
        <span className="font-display text-2xl text-berry">{question}</span>
        <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ type: "spring", stiffness: 200 }}>
          <ChevronDown className="text-berry" />
        </motion.div>
      </button>
      <motion.div
        initial={false}
        animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
        className="overflow-hidden"
      >
        <p className="pb-8 font-body text-lg text-berry/70 leading-relaxed">
          {answer}
        </p>
      </motion.div>
    </div>
  );
}

export default function Delivery() {
  return (
    <div className="pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-6 mb-24 text-center">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl font-display text-berry tracking-tighter"
        >
          <span className="italic font-light">Handle</span> With Care
        </motion.h1>
      </div>

      {/* Logistics Overview */}
      <section className="max-w-7xl mx-auto px-6 mb-32 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: Truck, title: "Same-Day Lagos", desc: "Order by 12PM for evening delivery anywhere within Lagos metropolis via our climate-controlled vans." },
          { icon: Package, title: "Diaspora Cold-Chain", desc: "Out of state? We utilize premium insulated packaging and overnight air freight to ensure pristine arrival." },
          { icon: ShieldCheck, title: "The Guarantee", desc: "If it arrives damaged, we refund it. Simple. Our packaging architecture is designed to withstand severe turbulence." },
        ].map((feature, i) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-10 rounded-[2rem] shadow-xl shadow-berry/5 text-center flex flex-col items-center"
          >
            <div className="w-16 h-16 bg-blush text-berry rounded-2xl flex items-center justify-center mb-8">
              <feature.icon size={32} />
            </div>
            <h3 className="font-display text-2xl text-berry mb-4">{feature.title}</h3>
            <p className="font-body text-berry/70 leading-relaxed">{feature.desc}</p>
          </motion.div>
        ))}
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-6 mb-20">
        <h2 className="text-4xl md:text-5xl font-display text-berry mb-12 text-center">Frequently Asked</h2>
        <div className="bg-blush/20 rounded-[2rem] p-8 md:p-12 border border-berry/5">
          <FAQItem 
            question="What is the shelf life of the cakes?"
            answer="Our cakes are best consumed within 3-4 days when stored in an airtight container in the refrigerator. We recommend letting them come to room temperature for 1-2 hours before serving for the optimal texture."
          />
          <FAQItem 
            question="Do you require a deposit?"
            answer="Yes, all custom orders require a 50% non-refundable deposit to secure your date and allow us to procure specialty ingredients. The remaining balance is due 24 hours prior to dispatch."
          />
          <FAQItem 
            question="Can I arrange my own pickup?"
            answer="Absolutely. You can select 'Studio Pickup' during checkout. However, please note that once the cake leaves our studio, we are no longer responsible for its structural integrity."
          />
        </div>
      </section>
    </div>
  );
}
