import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import BrandLoader from './components/BrandLoader';
import Layout from './components/Layout';
import SeoHead from './components/SeoHead';
import { AuthProvider } from './context/AuthContext';
import { CatalogProvider } from './context/CatalogContext';
import { CartProvider } from './context/CartContext';
import Home from './pages/Home';
import Order from './pages/Order';
import Gallery from './pages/Gallery';
import Builder from './pages/Builder';
import Flavors from './pages/Flavors';
import Delivery from './pages/Delivery';
import Treats from './pages/Treats';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import Admin from './pages/Admin';

export default function App() {
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  return (
    <ErrorBoundary>
      <BrandLoader />
      {gmpQuotaExceeded && (
        <div
          role="status"
          className="sticky top-0 z-50 w-full bg-[#FEF3C7] border-b border-[#F59E0B]/40 text-[#78350F] px-4 py-2.5 text-xs sm:text-sm text-center"
        >
          Google Maps Platform demo quota reached (100 requests/day). For higher limits, connect
          your own API key in Google Cloud.{' '}
          <a
            href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold underline underline-offset-2 hover:text-[#451A03]"
          >
            Learn more
          </a>
        </div>
      )}
      <AuthProvider>
        <CatalogProvider>
          <CartProvider>
            <BrowserRouter>
              <SeoHead />
              <Routes>
                <Route path="/" element={<Layout />}>
                  <Route index element={<Home />} />
                  <Route path="order" element={<Order />} />
                  <Route path="gallery" element={<Gallery />} />
                  <Route path="treats" element={<Treats />} />
                  <Route path="builder" element={<Builder />} />
                  <Route path="flavors" element={<Flavors />} />
                  <Route path="delivery" element={<Delivery />} />
                  <Route path="blog" element={<Blog />} />
                  <Route path="blog/:slug" element={<BlogPost />} />
                  <Route path="admin" element={<Admin />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </CartProvider>
        </CatalogProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
