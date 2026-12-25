import { useEffect, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, MessageCircle, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Footer from './Footer';
import CartDrawer from './CartDrawer';
import ChristmasEffects from './ChristmasEffects';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { BRAND_ASSETS } from '../data/cakes';
import { buildWhatsAppUrl } from '../lib/catalogService';

const NAV_LINKS = [
  { to: '/order', label: 'Order Now' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/treats', label: 'Treats' },
  { to: '/builder', label: 'Builder' },
  { to: '/blog', label: 'Blog' },
];

export default function Layout() {
  const location = useLocation();
  const { siteConfig } = useCatalog();
  const { totalCount, setDrawerOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const isBlogRoute = location.pathname.startsWith('/blog');
  const isAdminRoute = location.pathname.startsWith('/admin');

  const quickWhatsApp = buildWhatsAppUrl(
    siteConfig.whatsappNumber,
    `Hi ${siteConfig.businessName}! I'm reaching out from your website to order a cake or treats.`,
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink font-body">
      {/* Clean 3-Zone Top Bar Contract */}
      {!isAdminRoute && <ChristmasEffects />}
      <header className="sticky top-0 z-40 h-[68px] md:h-[78px] bg-white/95 backdrop-blur-md border-b border-plum-border">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Real Wordmark Logo */}
          <Link
            to="/"
            className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-royal rounded-lg"
            aria-label={`${siteConfig.businessName} Home`}
          >
            <img
              src={BRAND_ASSETS.wordmarkLogo}
              alt="Probakes Creations"
              decoding="sync"
              fetchPriority="high"
              className="h-12 sm:h-[54px] md:h-[61px] w-auto object-contain"
            />
          </Link>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-ink-muted" aria-label="Main navigation">
            {NAV_LINKS.map((item) => {
              const active =
                location.pathname === item.to ||
                (item.to === '/blog' && isBlogRoute);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'text-royal border-frosting font-semibold'
                      : 'border-transparent hover:text-royal'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action (+ mobile menu toggle) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-royal text-white text-sm font-semibold hover:bg-royal-dark transition-colors whitespace-nowrap shrink-0"
              aria-label={`Open order bag with ${totalCount} items`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Order Bag</span>
              {totalCount > 0 && (
                <span className="tabular-nums text-xs font-bold bg-frosting text-royal-deep px-1.5 py-0.5 rounded-md">
                  {totalCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden w-10 h-10 rounded-xl border border-plum-border flex items-center justify-center text-royal hover:bg-orchid transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-Down Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              aria-label="Mobile navigation"
              className="md:hidden bg-white border-b border-plum-border shadow-xl px-4 py-4 space-y-1"
            >
              {NAV_LINKS.map((item) => {
                const active =
                  location.pathname === item.to || (item.to === '/blog' && isBlogRoute);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`block px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                      active ? 'bg-blush-pop text-royal font-semibold' : 'text-ink hover:bg-orchid'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="pt-2 mt-2 border-t border-plum-border grid grid-cols-2 gap-2">
                <Link
                  to="/flavors"
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-ink-muted hover:bg-orchid text-center"
                >
                  Flavors
                </Link>
                <Link
                  to="/delivery"
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-ink-muted hover:bg-orchid text-center"
                >
                  Delivery &amp; FAQ
                </Link>
              </div>
              <a
                href={quickWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-royal text-white text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp
              </a>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-grow">
        <Outlet />
      </main>

      {!isAdminRoute && <Footer />}
      <CartDrawer />

      {/* Compact WhatsApp Floating Action Button */}
      {!isAdminRoute && (
        <a
          href={quickWhatsApp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Order directly on WhatsApp"
          className="fixed bottom-5 right-5 z-40 w-13 h-13 md:w-14 md:h-14 rounded-full bg-royal text-white shadow-lg shadow-royal/30 hover:bg-royal-dark hover:scale-105 transition-all flex items-center justify-center"
        >
          <MessageCircle className="w-6 h-6" />
        </a>
      )}
    </div>
  );
}
