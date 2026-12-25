import { Link } from 'react-router-dom';
import { Instagram, Lock, Mail, MessageCircle } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { BRAND_ASSETS } from '../data/cakes';
import { buildWhatsAppUrl } from '../lib/catalogService';

export default function Footer() {
  const { siteConfig } = useCatalog();
  const whatsappHref = buildWhatsAppUrl(
    siteConfig.whatsappNumber,
    `Hi ${siteConfig.businessName}, I'm reaching out from your website!`,
  );

  return (
    <footer className="bg-royal-deep text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-[68px] h-[95px] sm:w-[82px] sm:h-[109px] shrink-0 flex items-center justify-center">
                <img
                  src={BRAND_ASSETS.iconLogoLight}
                  alt="Probakes Creations icon"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-white">
                  {siteConfig.businessName}
                </p>
                <p className="text-xs text-white/70">Lagos, Nigeria</p>
              </div>
            </div>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              {siteConfig.tagline}. Handcrafted celebration cakes, flaky pastries, and joyful treat boxes delivered fresh to your door.
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-frosting text-royal-deep font-semibold text-sm hover:opacity-90 transition-opacity"
              >
                <MessageCircle className="w-4 h-4" />
                Order on WhatsApp
              </a>
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/25 text-white text-sm font-medium hover:bg-white/10 transition-colors"
              >
                <Instagram className="w-4 h-4" />
                Instagram
              </a>
            </div>
          </div>

          {/* Sitelink Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-frosting">Explore</h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link to="/order" className="hover:text-white transition-colors">Order Now</Link></li>
              <li><Link to="/gallery" className="hover:text-white transition-colors">Cake Gallery</Link></li>
              <li><Link to="/treats" className="hover:text-white transition-colors">Everyday Treats</Link></li>
              <li><Link to="/builder" className="hover:text-white transition-colors">Custom Cake Builder</Link></li>
              <li><Link to="/blog" className="hover:text-white transition-colors">Bakehouse Blog</Link></li>
            </ul>
          </div>

          {/* Bakery Info */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-frosting">Bakery &amp; Care</h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link to="/flavors" className="hover:text-white transition-colors">Flavors, Fillings &amp; Dietary</Link></li>
              <li><Link to="/delivery" className="hover:text-white transition-colors">Delivery, Shipping &amp; FAQ</Link></li>
              <li><Link to="/delivery#find-us" className="hover:text-white transition-colors">Find Bakery on Google Maps</Link></li>
              <li>
                <a
                  href={`mailto:${siteConfig.publicContactEmail}`}
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  {siteConfig.publicContactEmail}
                </a>
              </li>
              <li className="text-white/65 text-xs pt-1">
                {siteConfig.serviceArea}
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/65">
          <p>© {new Date().getFullYear()} {siteConfig.businessName}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a href="/llms.txt" className="hover:text-white transition-colors">AI Index</a>
            <a href="/sitemap.xml" className="hover:text-white transition-colors">Sitemap</a>
            <Link to="/admin" className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
              <Lock className="w-3.5 h-3.5" />
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
