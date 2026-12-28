import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AtSign,
  Check,
  Copy,
  Globe,
  Instagram,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  PlayCircle,
  Share2,
  Sparkles,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { BRAND_ASSETS, type SocialLink } from '../data/cakes';
import { buildWhatsAppUrl } from '../lib/catalogService';

function getSocialIcon(platform: SocialLink['platform']) {
  switch (platform) {
    case 'instagram':
      return Instagram;
    case 'youtube':
    case 'tiktok':
      return PlayCircle;
    case 'x':
      return AtSign;
    case 'website':
      return Globe;
    default:
      return Share2;
  }
}

export default function Footer() {
  const { siteConfig } = useCatalog();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const whatsappHref = buildWhatsAppUrl(
    siteConfig.whatsappNumber,
    `Hi ${siteConfig.businessName}, I'm reaching out from your website!`,
  );

  const displayEmail = siteConfig.publicContactEmail?.trim() || '';
  const displayAddress =
    siteConfig.shopAddress?.trim() ||
    '247 Ipaja Road, Lagos (by Opeki bus stop, by IKEDC/PHCN Ipaja - Alimosho, Lagos State, Nigeria)';

  const extraSocialLinks = (siteConfig.socialLinks || []).filter(
    (s) => s && s.url && s.url.startsWith('https://'),
  );

  const handleCopyEmail = async () => {
    if (!displayEmail) return;
    try {
      await navigator.clipboard.writeText(displayEmail);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Fallback: email stays selectable as plain text
    }
  };

  return (
    <footer className="bg-royal-deep text-white mt-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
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
                <p className="text-xs text-white/70">Ipaja, Alimosho · Lagos, Nigeria</p>
              </div>
            </div>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              {siteConfig.tagline}. Handcrafted celebration cakes, flaky pastries, and joyful treat boxes delivered fresh to your door.
            </p>
            <div className="flex flex-wrap gap-2.5">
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
              {extraSocialLinks.map((social) => {
                const Icon = getSocialIcon(social.platform);
                return (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-white/20 text-white/90 text-sm font-medium hover:bg-white/10 transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                    {social.label}
                  </a>
                );
              })}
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
              <li className="flex items-start gap-2 text-white/75 text-xs leading-relaxed pt-1">
                <MapPin className="w-4 h-4 text-frosting shrink-0 mt-0.5" />
                <span>{displayAddress}</span>
              </li>
              {displayEmail && (
                <li className="pt-1">
                  <div className="inline-flex items-center gap-2 rounded-xl bg-white/8 border border-white/15 px-3 py-2 max-w-full">
                    <Mail className="w-4 h-4 text-frosting shrink-0" />
                    <span className="text-xs sm:text-sm text-white/90 select-all break-all">
                      {displayEmail}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyEmail()}
                      aria-label="Copy email address"
                      className="ml-1 p-1 rounded-lg text-white/65 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                    >
                      {copiedEmail ? (
                        <Check className="w-3.5 h-3.5 text-frosting" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </li>
              )}
              <li className="text-white/60 text-xs pt-0.5">
                {siteConfig.serviceArea}
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/65">
          <p>© {new Date().getFullYear()} {siteConfig.businessName}. All rights reserved.</p>
          <Link to="/admin" className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
            <Lock className="w-3.5 h-3.5" />
            Admin
          </Link>
        </div>
      </div>

      {/* Creative Brand-Aligned Signature Footer Band */}
      <div className="relative border-t border-white/10 bg-gradient-to-r from-[#240533] via-[#4A0D6B] to-[#240533]">
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-transparent via-frosting to-transparent opacity-80"
        />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-center gap-2 text-center">
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-white/60 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-frosting" />
            Imagined By
          </span>
          <span className="font-calligraphy text-2xl leading-none bg-gradient-to-r from-white via-[#FFD1FB] to-frosting bg-clip-text text-transparent tracking-wide">
            Junestudios
          </span>
        </div>
      </div>
    </footer>
  );
}
