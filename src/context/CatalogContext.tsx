import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  SEED_BLOGS,
  SEED_CAKES,
  SEED_CATEGORIES,
  SEED_FAQS,
  SEED_FLAVORS,
  SEED_TESTIMONIALS,
  SEED_TREATS,
  SITE_CONFIG,
  type BlogPost,
  type CakeItem,
  type CategoryItem,
  type CustomSection,
  type FaqItem,
  type FlavorItem,
  type SiteConfig,
  type TestimonialItem,
  type TreatItem,
} from '../data/cakes';
import { fetchStorefrontCatalog } from '../lib/catalogService';

interface CatalogContextValue {
  cakes: CakeItem[];
  treats: TreatItem[];
  flavors: FlavorItem[];
  spongeFlavors: FlavorItem[];
  fillingFlavors: FlavorItem[];
  categories: CategoryItem[];
  cakeCategories: CategoryItem[];
  treatCategories: CategoryItem[];
  blogCategories: CategoryItem[];
  blogs: BlogPost[];
  publishedBlogs: BlogPost[];
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
  sections: CustomSection[];
  publishedSections: CustomSection[];
  siteConfig: SiteConfig;
  loading: boolean;
  firestoreStatus: {
    cakes: boolean;
    treats: boolean;
    flavors: boolean;
    categories: boolean;
    blogs: boolean;
    faqs: boolean;
    testimonials: boolean;
    sections: boolean;
    siteConfig: boolean;
  };
  refreshCatalog: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [cakes, setCakes] = useState<CakeItem[]>(SEED_CAKES);
  const [treats, setTreats] = useState<TreatItem[]>(SEED_TREATS);
  const [flavors, setFlavors] = useState<FlavorItem[]>(SEED_FLAVORS);
  const [categories, setCategories] = useState<CategoryItem[]>(SEED_CATEGORIES);
  const [blogs, setBlogs] = useState<BlogPost[]>(SEED_BLOGS);
  const [faqs, setFaqs] = useState<FaqItem[]>(SEED_FAQS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(SEED_TESTIMONIALS);
  const [sections, setSections] = useState<CustomSection[]>([]);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(SITE_CONFIG);
  const [loading, setLoading] = useState(true);
  const [firestoreStatus, setFirestoreStatus] = useState({
    cakes: false,
    treats: false,
    flavors: false,
    categories: false,
    blogs: false,
    faqs: false,
    testimonials: false,
    sections: false,
    siteConfig: false,
  });

  const refreshCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchStorefrontCatalog();
      setCakes(data.cakes);
      setTreats(data.treats);
      setFlavors(data.flavors);
      setCategories(data.categories);
      setBlogs(data.blogs);
      setFaqs(data.faqs);
      setTestimonials(data.testimonials);
      setSections(data.sections);
      setSiteConfig(data.siteConfig);
      setFirestoreStatus(data.fromFirestore);
    } catch (error) {
      console.error('Falling back to bundled catalog seed:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  // Warm key storefront images immediately during the loader, then cache the rest while idle
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const seen = new Set<string>();
    const preloadOne = (url: string, priority: 'high' | 'low') => {
      if (!url || url.startsWith('data:') || seen.has(url)) return;
      seen.add(url);
      const img = new Image();
      img.decoding = 'async';
      if ('fetchPriority' in img) {
        (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = priority;
      }
      img.src = url;
    };

    // High priority: above-the-fold home & first rows of treats/gallery
    treats.slice(0, 6).forEach((t) => preloadOne(t.image, 'high'));
    cakes.slice(0, 6).forEach((c) => preloadOne(c.img, 'high'));

    // Low priority: remaining catalog images warmed politely when main thread is idle
    const warmRest = () => {
      treats.slice(6).forEach((t) => preloadOne(t.image, 'low'));
      cakes.slice(6).forEach((c) => preloadOne(c.img, 'low'));
      blogs.slice(0, 6).forEach((b) => preloadOne(b.coverImage, 'low'));
    };

    const idleApi = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (idleApi.requestIdleCallback) {
      const id = idleApi.requestIdleCallback(warmRest, { timeout: 1800 });
      return () => idleApi.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(warmRest, 900);
    return () => window.clearTimeout(timer);
  }, [cakes, treats, blogs]);

  const spongeFlavors = useMemo(() => flavors.filter((f) => f.kind === 'sponge'), [flavors]);
  const fillingFlavors = useMemo(() => flavors.filter((f) => f.kind === 'filling'), [flavors]);
  const cakeCategories = useMemo(() => categories.filter((c) => c.scope === 'cake'), [categories]);
  const treatCategories = useMemo(() => categories.filter((c) => c.scope === 'treat'), [categories]);
  const blogCategories = useMemo(() => categories.filter((c) => c.scope === 'blog'), [categories]);
  const publishedBlogs = useMemo(() => blogs.filter((b) => b.published), [blogs]);
  const publishedSections = useMemo(() => sections.filter((s) => s.published), [sections]);

  return (
    <CatalogContext.Provider
      value={{
        cakes,
        treats,
        flavors,
        spongeFlavors,
        fillingFlavors,
        categories,
        cakeCategories,
        treatCategories,
        blogCategories,
        blogs,
        publishedBlogs,
        faqs,
        testimonials,
        sections,
        publishedSections,
        siteConfig,
        loading,
        firestoreStatus,
        refreshCatalog,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used inside CatalogProvider');
  }
  return ctx;
}
