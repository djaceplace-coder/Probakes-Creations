import { useState } from 'react';
import { ChevronDown, Clock, MessageCircle, ShieldCheck, Truck } from 'lucide-react';
import BakeryMapSection from '../components/BakeryMapSection';
import CustomSectionsRenderer from '../components/CustomSectionsRenderer';
import { useCatalog } from '../context/CatalogContext';
import { buildWhatsAppUrl } from '../lib/catalogService';

export default function Delivery() {
  const { faqs, siteConfig } = useCatalog();
  const [openId, setOpenId] = useState<string>(faqs[0]?.id || '');

  const whatsappUrl = buildWhatsAppUrl(
    siteConfig.whatsappNumber,
    `Hi ${siteConfig.businessName}! I have a question about delivery or nationwide shipping.`,
  );

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-gradient-to-b from-orchid to-white border-b border-plum-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-royal mb-2">
            Logistics &amp; Care
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-royal-deep">
            Delivery &amp; <span className="font-calligraphy font-normal text-royal">FAQ</span>
          </h1>
          <p className="text-base text-ink-muted max-w-xl mx-auto mt-3">
            {siteConfig.serviceArea}. From same-day Lagos drop-offs to insulated cold-chain air
            freight across Nigeria.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border border-plum-border bg-white p-7 space-y-3">
            <Clock className="w-7 h-7 text-royal" />
            <h2 className="font-display text-2xl font-bold text-royal-deep">Same-Day Lagos</h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Order before {siteConfig.deliveryCutoffHour}:00 (12:00 PM) for afternoon or evening
              delivery anywhere within Lagos metropolis via climate-controlled dispatch.
            </p>
          </div>
          <div className="rounded-2xl border border-plum-border bg-blush-pop/50 p-7 space-y-3">
            <Truck className="w-7 h-7 text-royal" />
            <h2 className="font-display text-2xl font-bold text-royal-deep">
              Nationwide Cold-Chain
            </h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Celebrating outside Lagos? Insulated packaging and overnight air freight keep your
              cake and treat boxes chilled and intact on arrival.
            </p>
          </div>
          <div className="rounded-2xl border border-plum-border bg-white p-7 space-y-3">
            <ShieldCheck className="w-7 h-7 text-royal" />
            <h2 className="font-display text-2xl font-bold text-royal-deep">Freshness Guarantee</h2>
            <p className="text-sm text-ink-muted leading-relaxed">
              Every box is sealed fresh before dispatch. If a delivery handled by our team arrives
              damaged, contact us right away on WhatsApp and we will make it right.
            </p>
          </div>
        </div>

        <BakeryMapSection />

        <section className="max-w-3xl mx-auto">
          <h2 className="font-display text-3xl font-bold text-royal-deep text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-plum-border border-y border-plum-border">
            {faqs.map((faq) => {
              const isOpen = openId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? '' : faq.id)}
                    aria-expanded={isOpen}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-lg font-semibold text-royal-deep">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-royal shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm text-ink-muted leading-relaxed">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-10 rounded-3xl bg-orchid border border-plum-border p-8 text-center space-y-4">
            <h3 className="font-display text-2xl font-bold text-royal-deep">
              Still have a delivery question?
            </h3>
            <p className="text-sm text-ink-muted">
              Chat directly with our dispatch team on WhatsApp for live availability and routes.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-royal text-white font-semibold text-sm hover:bg-royal-dark transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Message Dispatch on WhatsApp
            </a>
          </div>
        </section>
      </div>
      <CustomSectionsRenderer page="delivery" />
    </div>
  );
}
