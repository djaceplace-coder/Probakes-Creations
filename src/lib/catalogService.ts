import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { OperationType, handleFirestoreError } from './firestoreErrors';
import {
  SEED_BLOGS,
  SEED_CAKES,
  SEED_CATEGORIES,
  SEED_FAQS,
  SEED_FLAVORS,
  SEED_TESTIMONIALS,
  SEED_TREATS,
  SITE_CONFIG,
  type BlogBlock,
  type BlogGalleryImage,
  type BlogPost,
  type CakeItem,
  type CategoryItem,
  type CustomSection,
  type FaqItem,
  type FlavorItem,
  type SectionLayout,
  type SectionTargetPage,
  type SectionTheme,
  type SiteConfig,
  type SocialLink,
  type TestimonialItem,
  type TreatItem,
} from '../data/cakes';

const ALLOWED_IMAGE_URL_RE = /^(https:\/\/.+|\/assets\/.+|\/src\/assets\/.+|data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+)$/;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export type OrderKind = 'custom_cake' | 'treat' | 'replica_cake' | 'basket';
export type OrderStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';

export interface OrderInquiry {
  id: string;
  kind: OrderKind;
  itemName: string;
  summary: string;
  tiers?: number;
  quantityLabel?: string;
  priceNgn?: number;
  deliveryType?: string;
  deliveryDate?: string;
  baseCakeRef?: string;
  status: OrderStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export function sanitizeId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
  return cleaned || `item-${Date.now()}`;
}

export function slugify(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);
}

function clampString(value: string, max: number): string {
  return String(value || '').trim().slice(0, max);
}

function assertValidImage(value: string, label: string): string {
  const trimmed = String(value || '').trim();
  if (!ALLOWED_IMAGE_URL_RE.test(trimmed)) {
    throw new Error(`${label} must be an https:// URL or an uploaded JPG/PNG/WebP image.`);
  }
  if (trimmed.startsWith('data:') && trimmed.length > 350000) {
    throw new Error(`${label} is too large. Please upload a smaller image.`);
  }
  if (!trimmed.startsWith('data:') && trimmed.length > 500) {
    throw new Error(`${label} URL is too long.`);
  }
  return trimmed;
}

function assertHexColor(value: string, label: string): string {
  const trimmed = String(value || '').trim().slice(0, 16);
  if (!HEX_COLOR_RE.test(trimmed)) {
    throw new Error(`${label} must be a 6-digit hex color (e.g. #8A00C2).`);
  }
  return trimmed;
}

function sanitizeBlogBlocks(blocks: BlogBlock[]): Record<string, unknown>[] {
  return (blocks || []).slice(0, 40).map((b) => {
    const cleanType: BlogBlock['type'] =
      b.type === 'heading' || b.type === 'quote' || b.type === 'list' || b.type === 'image'
        ? b.type
        : 'paragraph';
    const base: Record<string, unknown> = {
      id: sanitizeId(b.id || `b-${Math.random().toString(36).slice(2, 7)}`),
      type: cleanType,
    };
    if (cleanType === 'list') {
      base.items = (b.items || []).map((i) => clampString(i, 300)).filter(Boolean).slice(0, 20);
    } else if (cleanType === 'image') {
      base.imageUrl = assertValidImage(b.imageUrl || '', 'Blog inline image');
      base.caption = clampString(b.caption || '', 180);
    } else {
      base.text = clampString(b.text || '', 2000);
    }
    return base;
  });
}

function sanitizeBlogGallery(gallery?: BlogGalleryImage[]): Record<string, unknown>[] {
  return (gallery || [])
    .slice(0, 10)
    .filter((item) => item && typeof item.url === 'string' && item.url.trim().length > 0)
    .map((item, index) => {
      const url = assertValidImage(item.url, `Event photo #${index + 1}`);
      if (url.startsWith('data:') && url.length > 90000) {
        throw new Error(`Event photo #${index + 1} is too large. Please re-upload it using the photo uploader.`);
      }
      const clean: Record<string, unknown> = {
        id: sanitizeId(item.id || `photo-${index + 1}`),
        url,
      };
      const caption = clampString(item.caption || '', 160);
      if (caption) {
        clean.caption = caption;
      }
      return clean;
    });
}

const VALID_SECTION_PAGES: SectionTargetPage[] = [
  'home',
  'order',
  'treats',
  'gallery',
  'builder',
  'flavors',
  'delivery',
  'blog',
];
const VALID_SECTION_LAYOUTS: SectionLayout[] = ['highlight', 'cards', 'banner', 'split'];
const VALID_SECTION_THEMES: SectionTheme[] = ['white', 'orchid', 'blush', 'royal'];
const VALID_SOCIAL_PLATFORMS: SocialLink['platform'][] = [
  'instagram',
  'tiktok',
  'facebook',
  'x',
  'youtube',
  'pinterest',
  'website',
  'other',
];

function sanitizeSocialLinks(links?: SocialLink[]): SocialLink[] {
  return (links || [])
    .slice(0, 10)
    .filter((item) => item && typeof item.url === 'string' && item.url.trim().startsWith('https://'))
    .map((item, idx) => ({
      id: sanitizeId(item.id || `social-${idx + 1}`),
      platform: VALID_SOCIAL_PLATFORMS.includes(item.platform) ? item.platform : 'other',
      label: clampString(item.label || item.platform || 'Social Link', 40),
      url: clampString(item.url, 240),
    }));
}

export function formatNaira(amount: number): string {
  return `₦${Math.round(Number(amount) || 0).toLocaleString('en-NG')}`;
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanDigits = String(phoneDigits || SITE_CONFIG.whatsappNumber).replace(/\D/g, '');
  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(message)}`;
}

// ---------------------------------------------------------------------------
// Passcode Verification & Cross-Device Update
// ---------------------------------------------------------------------------
export async function verifyAdminPasscode(passcodeHash: string): Promise<boolean> {
  try {
    await setDoc(doc(db, 'adminGate', 'verify'), {
      proof: passcodeHash,
      ts: serverTimestamp(),
    });
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      return false;
    }
    throw error;
  }
}

export async function changeAdminPasscode(
  currentHash: string,
  nextHash: string,
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'adminGate', 'verify'), {
      proof: currentHash,
      ts: serverTimestamp(),
    });
    batch.set(doc(db, 'adminAuth', 'config'), {
      passcodeHash: nextHash,
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'adminAuth/config');
  }
}

// Helper to stamp the atomic verification ticket on every admin batch
function stampGate(batch: ReturnType<typeof writeBatch>, adminHash: string) {
  batch.set(doc(db, 'adminGate', 'verify'), {
    proof: adminHash,
    ts: serverTimestamp(),
  });
}

// ---------------------------------------------------------------------------
// Public Storefront Catalog Reads (One-time bounded queries)
// ---------------------------------------------------------------------------
export interface LoadedCatalog {
  cakes: CakeItem[];
  treats: TreatItem[];
  flavors: FlavorItem[];
  categories: CategoryItem[];
  blogs: BlogPost[];
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
  sections: CustomSection[];
  siteConfig: SiteConfig;
  fromFirestore: {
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
}

export async function fetchStorefrontCatalog(): Promise<LoadedCatalog> {
  const [
    cakesSnap,
    treatsSnap,
    flavorsSnap,
    categoriesSnap,
    blogsSnap,
    faqsSnap,
    testimonialsSnap,
    sectionsSnap,
    siteSnap,
  ] = await Promise.all([
    getDocs(query(collection(db, 'cakes'), orderBy('cakeNumber', 'asc'), limit(120))).catch(
      (err) => {
        console.warn('cakes fallback:', err);
        return null;
      },
    ),
    getDocs(query(collection(db, 'treats'), orderBy('sortOrder', 'asc'), limit(80))).catch(
      (err) => {
        console.warn('treats fallback:', err);
        return null;
      },
    ),
    getDocs(query(collection(db, 'flavors'), orderBy('sortOrder', 'asc'), limit(50))).catch(
      (err) => {
        console.warn('flavors fallback:', err);
        return null;
      },
    ),
    getDocs(query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(60))).catch(
      (err) => {
        console.warn('categories fallback:', err);
        return null;
      },
    ),
    getDocs(query(collection(db, 'blogs'), orderBy('publishedAt', 'desc'), limit(60))).catch(
      (err) => {
        console.warn('blogs fallback:', err);
        return null;
      },
    ),
    getDocs(query(collection(db, 'faqs'), orderBy('sortOrder', 'asc'), limit(30))).catch(
      (err) => {
        console.warn('faqs fallback:', err);
        return null;
      },
    ),
    getDocs(query(collection(db, 'testimonials'), orderBy('sortOrder', 'asc'), limit(30))).catch(
      (err) => {
        console.warn('testimonials fallback:', err);
        return null;
      },
    ),
    getDocs(query(collection(db, 'sections'), orderBy('sortOrder', 'asc'), limit(50))).catch(
      (err) => {
        console.warn('sections fallback:', err);
        return null;
      },
    ),
    getDoc(doc(db, 'siteConfig', 'main')).catch((err) => {
      console.warn('siteConfig fallback:', err);
      return null;
    }),
  ]);

  const cakes: CakeItem[] =
    !cakesSnap || cakesSnap.empty
      ? SEED_CAKES
      : cakesSnap.docs.map((d) => {
          const data = d.data();
          const tiers = Number(data.tiers) || 1;
          return {
            id: Number(data.cakeNumber) || 1,
            docId: d.id,
            type: String(data.type || 'Birthday'),
            img: String(data.img || ''),
            tiers,
            frosting: String(data.frosting || ''),
            hours: Number(data.hours) || 4,
            priceNgn:
              typeof data.priceNgn === 'number'
                ? data.priceNgn
                : 35000 + (tiers - 1) * 32000,
            featured: Boolean(data.featured),
          };
        });

  const treats: TreatItem[] =
    !treatsSnap || treatsSnap.empty
      ? SEED_TREATS
      : treatsSnap.docs.map((d) => {
          const data = d.data();
          const priceNgn = Number(data.priceNgn) || 0;
          return {
            id: d.id,
            name: String(data.name || ''),
            description: String(data.description || ''),
            category: String(data.category || 'Donuts & Sweet'),
            priceNgn,
            priceLabel: String(data.priceLabel || formatNaira(priceNgn)),
            image: String(data.image || ''),
            available: data.available !== false,
            sortOrder: Number(data.sortOrder) || 0,
          };
        });

  const flavors: FlavorItem[] =
    !flavorsSnap || flavorsSnap.empty
      ? SEED_FLAVORS
      : flavorsSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            kind: data.kind === 'filling' ? 'filling' : 'sponge',
            color: String(data.color || '#FFFDF7'),
            accentColor: String(data.accentColor || '#E9D6B0'),
            description: String(data.description || ''),
            sortOrder: Number(data.sortOrder) || 0,
          };
        });

  const categories: CategoryItem[] =
    !categoriesSnap || categoriesSnap.empty
      ? SEED_CATEGORIES
      : categoriesSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            scope: data.scope === 'cake' || data.scope === 'blog' ? data.scope : 'treat',
            sortOrder: Number(data.sortOrder) || 0,
          };
        });

  const blogs: BlogPost[] =
    !blogsSnap || blogsSnap.empty
      ? SEED_BLOGS
      : blogsSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            slug: String(data.slug || d.id),
            title: String(data.title || ''),
            excerpt: String(data.excerpt || ''),
            category: String(data.category || 'Cake Guides'),
            author: String(data.author || 'Probakes Kitchen'),
            coverImage: String(data.coverImage || ''),
            readTimeMinutes: Number(data.readTimeMinutes) || 3,
            publishedAt: String(data.publishedAt || ''),
            published: data.published !== false,
            featured: Boolean(data.featured),
            seoTitle: typeof data.seoTitle === 'string' ? data.seoTitle : undefined,
            seoDescription:
              typeof data.seoDescription === 'string' ? data.seoDescription : undefined,
            ctaLabel: typeof data.ctaLabel === 'string' ? data.ctaLabel : undefined,
            ctaLink: typeof data.ctaLink === 'string' ? data.ctaLink : undefined,
            postKind: data.postKind === 'event' ? 'event' : 'article',
            eventDate: typeof data.eventDate === 'string' ? data.eventDate : undefined,
            eventLocation:
              typeof data.eventLocation === 'string' ? data.eventLocation : undefined,
            eventHighlights:
              typeof data.eventHighlights === 'string' ? data.eventHighlights : undefined,
            gallery: Array.isArray(data.gallery)
              ? (data.gallery as BlogGalleryImage[]).filter((g) => g && typeof g.url === 'string')
              : [],
            blocks: Array.isArray(data.blocks) ? (data.blocks as BlogBlock[]) : [],
          };
        });

  const faqs: FaqItem[] =
    !faqsSnap || faqsSnap.empty
      ? SEED_FAQS
      : faqsSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            question: String(data.question || ''),
            answer: String(data.answer || ''),
            sortOrder: Number(data.sortOrder) || 0,
          };
        });

  const testimonials: TestimonialItem[] =
    !testimonialsSnap || testimonialsSnap.empty
      ? SEED_TESTIMONIALS
      : testimonialsSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            text: String(data.text || ''),
            author: String(data.author || ''),
            rating: Number(data.rating) || 5,
            sortOrder: Number(data.sortOrder) || 0,
          };
        });

  const siteData = siteSnap && siteSnap.exists() ? siteSnap.data() : null;
  const siteConfig: SiteConfig = siteData
    ? {
        ...SITE_CONFIG,
        businessName: String(siteData.businessName || SITE_CONFIG.businessName),
        shortName: String(siteData.shortName || SITE_CONFIG.shortName),
        tagline: String(siteData.tagline || SITE_CONFIG.tagline),
        description: String(siteData.description || SITE_CONFIG.description),
        heroHeadline:
          typeof siteData.heroHeadline === 'string'
            ? siteData.heroHeadline
            : SITE_CONFIG.heroHeadline,
        heroSubheadline:
          typeof siteData.heroSubheadline === 'string'
            ? siteData.heroSubheadline
            : SITE_CONFIG.heroSubheadline,
        canonicalUrl: String(siteData.canonicalUrl || SITE_CONFIG.canonicalUrl),
        whatsappNumber: String(siteData.whatsappNumber || SITE_CONFIG.whatsappNumber),
        telephone: String(siteData.telephone || SITE_CONFIG.telephone),
        publicContactEmail:
          typeof siteData.publicContactEmail === 'string'
            ? siteData.publicContactEmail === 'info@probakescreations.com.ng'
              ? ''
              : siteData.publicContactEmail
            : '',
        instagramUrl: String(siteData.instagramUrl || SITE_CONFIG.instagramUrl),
        socialLinks: Array.isArray(siteData.socialLinks)
          ? (siteData.socialLinks as SocialLink[]).filter(
              (s) => s && typeof s.url === 'string' && s.url.startsWith('https://'),
            )
          : [],
        shopAddress:
          typeof siteData.shopAddress === 'string' && siteData.shopAddress.trim()
            ? siteData.shopAddress
            : SITE_CONFIG.shopAddress,
        shopMapQuery:
          typeof siteData.shopMapQuery === 'string' && siteData.shopMapQuery.trim()
            ? siteData.shopMapQuery
            : SITE_CONFIG.shopMapQuery,
        serviceArea: String(siteData.serviceArea || SITE_CONFIG.serviceArea),
        deliveryCutoffHour:
          typeof siteData.deliveryCutoffHour === 'number'
            ? siteData.deliveryCutoffHour
            : SITE_CONFIG.deliveryCutoffHour,
        christmasMode: Boolean(siteData.christmasMode),
        promoTickerEnabled: Boolean(siteData.promoTickerEnabled),
        promoTickerText:
          typeof siteData.promoTickerText === 'string' ? siteData.promoTickerText : '',
        promoTickerLinkLabel:
          typeof siteData.promoTickerLinkLabel === 'string' ? siteData.promoTickerLinkLabel : '',
        promoTickerLinkUrl:
          typeof siteData.promoTickerLinkUrl === 'string' ? siteData.promoTickerLinkUrl : '',
        eventPopupEnabled: Boolean(siteData.eventPopupEnabled),
        eventPopupEyebrow:
          typeof siteData.eventPopupEyebrow === 'string' ? siteData.eventPopupEyebrow : '',
        eventPopupTitle:
          typeof siteData.eventPopupTitle === 'string' ? siteData.eventPopupTitle : '',
        eventPopupBody:
          typeof siteData.eventPopupBody === 'string' ? siteData.eventPopupBody : '',
        eventPopupImage:
          typeof siteData.eventPopupImage === 'string' ? siteData.eventPopupImage : '',
        eventPopupCtaLabel:
          typeof siteData.eventPopupCtaLabel === 'string' ? siteData.eventPopupCtaLabel : '',
        eventPopupCtaLink:
          typeof siteData.eventPopupCtaLink === 'string' ? siteData.eventPopupCtaLink : '',
      }
    : {
        ...SITE_CONFIG,
        publicContactEmail: '',
        socialLinks: [],
        christmasMode: false,
        promoTickerEnabled: false,
        eventPopupEnabled: false,
      };

  const sections: CustomSection[] =
    !sectionsSnap || sectionsSnap.empty
      ? []
      : sectionsSnap.docs.map((d) => {
          const data = d.data();
          const targetPage = VALID_SECTION_PAGES.includes(data.targetPage as SectionTargetPage)
            ? (data.targetPage as SectionTargetPage)
            : 'home';
          const layout = VALID_SECTION_LAYOUTS.includes(data.layout as SectionLayout)
            ? (data.layout as SectionLayout)
            : 'highlight';
          const theme = VALID_SECTION_THEMES.includes(data.theme as SectionTheme)
            ? (data.theme as SectionTheme)
            : 'white';
          return {
            id: d.id,
            targetPage,
            layout,
            theme,
            eyebrow: typeof data.eyebrow === 'string' ? data.eyebrow : undefined,
            heading: String(data.heading || ''),
            body: String(data.body || ''),
            imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : undefined,
            ctaLabel: typeof data.ctaLabel === 'string' ? data.ctaLabel : undefined,
            ctaLink: typeof data.ctaLink === 'string' ? data.ctaLink : undefined,
            categoryFilter:
              typeof data.categoryFilter === 'string' ? data.categoryFilter : undefined,
            sortOrder: Number(data.sortOrder) || 0,
            published: data.published !== false,
          };
        });

  return {
    cakes,
    treats,
    flavors,
    categories,
    blogs,
    faqs,
    testimonials,
    sections,
    siteConfig,
    fromFirestore: {
      cakes: Boolean(cakesSnap && !cakesSnap.empty),
      treats: Boolean(treatsSnap && !treatsSnap.empty),
      flavors: Boolean(flavorsSnap && !flavorsSnap.empty),
      categories: Boolean(categoriesSnap && !categoriesSnap.empty),
      blogs: Boolean(blogsSnap && !blogsSnap.empty),
      faqs: Boolean(faqsSnap && !faqsSnap.empty),
      testimonials: Boolean(testimonialsSnap && !testimonialsSnap.empty),
      sections: Boolean(sectionsSnap && !sectionsSnap.empty),
      siteConfig: Boolean(siteSnap && siteSnap.exists()),
    },
  };
}

// ---------------------------------------------------------------------------
// Explicit One-Click Seed to Firestore (Admin Only)
// ---------------------------------------------------------------------------
export async function seedCatalogToFirestore(
  adminHash: string,
): Promise<{ totalDocs: number }> {
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);

    for (const cat of SEED_CATEGORIES) {
      batch.set(doc(db, 'categories', sanitizeId(cat.id)), {
        name: clampString(cat.name, 40),
        scope: cat.scope,
        sortOrder: cat.sortOrder,
        updatedAt: serverTimestamp(),
      });
    }

    for (const treat of SEED_TREATS) {
      batch.set(doc(db, 'treats', sanitizeId(treat.id)), {
        name: clampString(treat.name, 80),
        description: clampString(treat.description, 160),
        category: clampString(treat.category || 'Donuts & Sweet', 40),
        priceNgn: Math.round(treat.priceNgn),
        priceLabel: clampString(treat.priceLabel || formatNaira(treat.priceNgn), 40),
        image: assertValidImage(treat.image, 'Treat image'),
        available: Boolean(treat.available),
        sortOrder: treat.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const flavor of SEED_FLAVORS) {
      batch.set(doc(db, 'flavors', sanitizeId(flavor.id)), {
        name: clampString(flavor.name, 60),
        kind: flavor.kind,
        color: assertHexColor(flavor.color, 'Flavor color'),
        accentColor: assertHexColor(flavor.accentColor, 'Flavor accent color'),
        description: clampString(flavor.description, 240),
        sortOrder: flavor.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const post of SEED_BLOGS) {
      const id = sanitizeId(post.slug);
      batch.set(doc(db, 'blogs', id), {
        slug: slugify(post.slug),
        title: clampString(post.title, 160),
        excerpt: clampString(post.excerpt, 400),
        category: clampString(post.category, 50),
        author: clampString(post.author, 60),
        coverImage: assertValidImage(post.coverImage, 'Blog cover image'),
        readTimeMinutes: Math.max(1, Math.min(60, Math.round(post.readTimeMinutes))),
        publishedAt: clampString(post.publishedAt, 30),
        published: Boolean(post.published),
        featured: Boolean(post.featured),
        seoTitle: clampString(post.seoTitle || post.title, 120),
        seoDescription: clampString(post.seoDescription || post.excerpt, 240),
        ctaLabel: clampString(post.ctaLabel || 'Order on WhatsApp', 60),
        ctaLink: clampString(post.ctaLink || '/order', 120),
        blocks: sanitizeBlogBlocks(post.blocks),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const faq of SEED_FAQS) {
      batch.set(doc(db, 'faqs', sanitizeId(faq.id)), {
        question: clampString(faq.question, 180),
        answer: clampString(faq.answer, 800),
        sortOrder: faq.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const review of SEED_TESTIMONIALS) {
      batch.set(doc(db, 'testimonials', sanitizeId(review.id)), {
        text: clampString(review.text, 400),
        author: clampString(review.author, 60),
        rating: Math.min(5, Math.max(1, review.rating)),
        sortOrder: review.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const cake of SEED_CAKES) {
      batch.set(doc(db, 'cakes', sanitizeId(cake.docId)), {
        cakeNumber: cake.id,
        type: clampString(cake.type, 40),
        img: assertValidImage(cake.img, 'Cake image'),
        tiers: cake.tiers,
        frosting: clampString(cake.frosting, 80),
        hours: cake.hours,
        priceNgn: cake.priceNgn || 35000,
        featured: Boolean(cake.featured),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(doc(db, 'siteConfig', 'main'), {
      businessName: clampString(SITE_CONFIG.businessName, 80),
      shortName: clampString(SITE_CONFIG.shortName, 24),
      tagline: clampString(SITE_CONFIG.tagline, 160),
      description: clampString(SITE_CONFIG.description, 500),
      heroHeadline: clampString(SITE_CONFIG.heroHeadline || '', 120),
      heroSubheadline: clampString(SITE_CONFIG.heroSubheadline || '', 280),
      canonicalUrl: clampString(SITE_CONFIG.canonicalUrl, 200),
      whatsappNumber: SITE_CONFIG.whatsappNumber.replace(/\D/g, '').slice(0, 15),
      telephone: clampString(SITE_CONFIG.telephone, 24),
      publicContactEmail: '',
      instagramUrl: clampString(SITE_CONFIG.instagramUrl, 200),
      socialLinks: [],
      shopAddress: clampString(SITE_CONFIG.shopAddress || '', 240),
      shopMapQuery: clampString(SITE_CONFIG.shopMapQuery || '', 240),
      serviceArea: clampString(SITE_CONFIG.serviceArea, 160),
      deliveryCutoffHour: Math.min(23, Math.max(0, Math.round(SITE_CONFIG.deliveryCutoffHour))),
      christmasMode: false,
      promoTickerEnabled: false,
      promoTickerText: '',
      promoTickerLinkLabel: '',
      promoTickerLinkUrl: '',
      eventPopupEnabled: false,
      eventPopupEyebrow: '',
      eventPopupTitle: '',
      eventPopupBody: '',
      eventPopupImage: '',
      eventPopupCtaLabel: '',
      eventPopupCtaLink: '',
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    return {
      totalDocs:
        SEED_CATEGORIES.length +
        SEED_TREATS.length +
        SEED_FLAVORS.length +
        SEED_BLOGS.length +
        SEED_FAQS.length +
        SEED_TESTIMONIALS.length +
        SEED_CAKES.length +
        1,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'catalog-seed');
  }
}

// ---------------------------------------------------------------------------
// Admin CRUD: Treats
// ---------------------------------------------------------------------------
export async function upsertTreat(
  adminHash: string,
  input: Omit<TreatItem, 'id' | 'priceLabel'> & { id?: string; priceLabel?: string },
  isExisting: boolean,
): Promise<string> {
  const id = sanitizeId(input.id || input.name || `treat-${Date.now()}`);
  const priceNgn = Math.max(0, Math.min(100000000, Math.round(Number(input.priceNgn) || 0)));
  const ref = doc(db, 'treats', id);
  const payloadBase = {
    name: clampString(input.name, 80),
    description: clampString(input.description, 160),
    category: clampString(input.category || 'Donuts & Sweet', 40),
    priceNgn,
    priceLabel: clampString(input.priceLabel || formatNaira(priceNgn), 40),
    image: assertValidImage(input.image, 'Treat image'),
    available: Boolean(input.available),
    sortOrder: Math.max(0, Math.min(1000, Number(input.sortOrder) || 0)),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    if (isExisting) {
      batch.update(ref, payloadBase);
    } else {
      batch.set(ref, { ...payloadBase, createdAt: serverTimestamp() });
    }
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, `treats/${id}`);
  }
}

export async function removeTreat(adminHash: string, treatId: string): Promise<void> {
  const id = sanitizeId(treatId);
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    batch.delete(doc(db, 'treats', id));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `treats/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Admin CRUD: Cakes
// ---------------------------------------------------------------------------
export async function upsertCake(
  adminHash: string,
  input: {
    docId?: string;
    id: number;
    type: string;
    img: string;
    tiers: number;
    frosting: string;
    hours: number;
    priceNgn?: number;
    featured: boolean;
  },
  isExisting: boolean,
): Promise<string> {
  const id = sanitizeId(input.docId || `cake-${input.id}`);
  const tiers = Math.max(1, Math.min(6, Math.round(Number(input.tiers) || 1)));
  const ref = doc(db, 'cakes', id);
  const payloadBase = {
    cakeNumber: Math.max(1, Math.min(9999, Math.round(Number(input.id) || 1))),
    type: clampString(input.type || 'Birthday', 40),
    img: assertValidImage(input.img, 'Cake image'),
    tiers,
    frosting: clampString(input.frosting, 80),
    hours: Math.max(1, Math.min(200, Math.round(Number(input.hours) || 4))),
    priceNgn: Math.max(0, Math.min(100000000, Math.round(Number(input.priceNgn) || 35000 + (tiers - 1) * 32000))),
    featured: Boolean(input.featured),
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    if (isExisting) {
      batch.update(ref, payloadBase);
    } else {
      batch.set(ref, { ...payloadBase, createdAt: serverTimestamp() });
    }
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, `cakes/${id}`);
  }
}

export async function removeCake(adminHash: string, docId: string): Promise<void> {
  const id = sanitizeId(docId);
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    batch.delete(doc(db, 'cakes', id));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `cakes/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Admin CRUD: Categories
// ---------------------------------------------------------------------------
export async function upsertCategory(
  adminHash: string,
  input: CategoryItem,
): Promise<string> {
  const id = sanitizeId(input.id || `${input.scope}-${input.name}`);
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    batch.set(doc(db, 'categories', id), {
      name: clampString(input.name, 40),
      scope: input.scope,
      sortOrder: Math.max(0, Math.min(1000, Number(input.sortOrder) || 0)),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `categories/${id}`);
  }
}

export async function removeCategory(adminHash: string, catId: string): Promise<void> {
  const id = sanitizeId(catId);
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    batch.delete(doc(db, 'categories', id));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Admin CRUD: Blog Posts
// ---------------------------------------------------------------------------
export async function upsertBlogPost(
  adminHash: string,
  post: Omit<BlogPost, 'id'> & { id?: string },
  isExisting: boolean,
): Promise<string> {
  const cleanSlug = slugify(post.slug || post.title) || `post-${Date.now()}`;
  const id = sanitizeId(isExisting && post.id ? post.id : cleanSlug);
  const ref = doc(db, 'blogs', id);

  const sanitizedBlocks = sanitizeBlogBlocks(post.blocks);
  const sanitizedGallery = sanitizeBlogGallery(post.gallery);
  const postKind: 'article' | 'event' = post.postKind === 'event' ? 'event' : 'article';

  const payloadBase: Record<string, unknown> = {
    slug: cleanSlug,
    title: clampString(post.title, 160),
    excerpt: clampString(post.excerpt, 400),
    category: clampString(post.category || (postKind === 'event' ? 'Events' : 'Cake Guides'), 50),
    author: clampString(post.author || 'Probakes Kitchen', 60),
    coverImage: assertValidImage(post.coverImage, 'Blog cover image'),
    readTimeMinutes: Math.max(1, Math.min(60, Math.round(Number(post.readTimeMinutes) || 3))),
    publishedAt: clampString(post.publishedAt || new Date().toISOString().split('T')[0], 30),
    published: Boolean(post.published),
    featured: Boolean(post.featured),
    seoTitle: clampString(post.seoTitle || post.title, 120),
    seoDescription: clampString(post.seoDescription || post.excerpt, 240),
    ctaLabel: clampString(post.ctaLabel || 'Order on WhatsApp', 60),
    ctaLink: clampString(post.ctaLink || '/order', 120),
    postKind,
    eventDate: clampString(post.eventDate || '', 60),
    eventLocation: clampString(post.eventLocation || '', 120),
    eventHighlights: clampString(post.eventHighlights || '', 400),
    gallery: sanitizedGallery,
    blocks: sanitizedBlocks,
    updatedAt: serverTimestamp(),
  };

  // Safety check against Firestore's 1 MB document limit when attaching up to 10 photos
  const approxBytes = JSON.stringify({
    ...payloadBase,
    updatedAt: '0000-00-00T00:00:00Z',
  }).length;
  if (approxBytes > 960000) {
    throw new Error(
      'This post and its photos are close to the 1 MB storage limit. Remove 1–2 photos or use a smaller cover image.',
    );
  }

  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    if (isExisting) {
      batch.update(ref, payloadBase);
    } else {
      batch.set(ref, { ...payloadBase, createdAt: serverTimestamp() });
    }
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, isExisting ? OperationType.UPDATE : OperationType.CREATE, `blogs/${id}`);
  }
}

export async function removeBlogPost(adminHash: string, blogId: string): Promise<void> {
  const id = sanitizeId(blogId);
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    batch.delete(doc(db, 'blogs', id));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `blogs/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Admin CRUD: Flavors, FAQs, Testimonials, Site Config
// ---------------------------------------------------------------------------
export async function upsertFlavor(
  adminHash: string,
  flavor: FlavorItem,
  isExisting: boolean,
): Promise<string> {
  const id = sanitizeId(flavor.id || flavor.name);
  const ref = doc(db, 'flavors', id);
  const payloadBase = {
    name: clampString(flavor.name, 60),
    kind: flavor.kind === 'filling' ? 'filling' : 'sponge',
    color: assertHexColor(flavor.color, 'Color'),
    accentColor: assertHexColor(flavor.accentColor, 'Accent color'),
    description: clampString(flavor.description, 240),
    sortOrder: Math.max(0, Math.min(1000, Number(flavor.sortOrder) || 0)),
    updatedAt: serverTimestamp(),
  };
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    if (isExisting) {
      batch.update(ref, payloadBase);
    } else {
      batch.set(ref, { ...payloadBase, createdAt: serverTimestamp() });
    }
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `flavors/${id}`);
  }
}

export async function removeFlavor(adminHash: string, id: string): Promise<void> {
  const safeId = sanitizeId(id);
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    batch.delete(doc(db, 'flavors', safeId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `flavors/${safeId}`);
  }
}

export async function upsertFaq(
  adminHash: string,
  faq: FaqItem,
  isExisting: boolean,
): Promise<string> {
  const id = sanitizeId(faq.id || `faq-${Date.now()}`);
  const ref = doc(db, 'faqs', id);
  const payloadBase = {
    question: clampString(faq.question, 180),
    answer: clampString(faq.answer, 800),
    sortOrder: Math.max(0, Math.min(1000, Number(faq.sortOrder) || 0)),
    updatedAt: serverTimestamp(),
  };
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    if (isExisting) {
      batch.update(ref, payloadBase);
    } else {
      batch.set(ref, { ...payloadBase, createdAt: serverTimestamp() });
    }
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `faqs/${id}`);
  }
}

export async function removeFaq(adminHash: string, id: string): Promise<void> {
  const safeId = sanitizeId(id);
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    batch.delete(doc(db, 'faqs', safeId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `faqs/${safeId}`);
  }
}

export async function upsertTestimonial(
  adminHash: string,
  item: TestimonialItem,
  isExisting: boolean,
): Promise<string> {
  const id = sanitizeId(item.id || `rev-${Date.now()}`);
  const ref = doc(db, 'testimonials', id);
  const payloadBase = {
    text: clampString(item.text, 400),
    author: clampString(item.author, 60),
    rating: Math.max(1, Math.min(5, Number(item.rating) || 5)),
    sortOrder: Math.max(0, Math.min(1000, Number(item.sortOrder) || 0)),
    updatedAt: serverTimestamp(),
  };
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    if (isExisting) {
      batch.update(ref, payloadBase);
    } else {
      batch.set(ref, { ...payloadBase, createdAt: serverTimestamp() });
    }
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `testimonials/${id}`);
  }
}

export async function removeTestimonial(adminHash: string, id: string): Promise<void> {
  const safeId = sanitizeId(id);
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    batch.delete(doc(db, 'testimonials', safeId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `testimonials/${safeId}`);
  }
}

export async function updateSiteConfigAdmin(
  adminHash: string,
  config: SiteConfig,
): Promise<void> {
  const cleanPopupImage = config.eventPopupImage?.trim()
    ? assertValidImage(config.eventPopupImage, 'Event popup photo')
    : '';
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    batch.set(doc(db, 'siteConfig', 'main'), {
      businessName: clampString(config.businessName, 80),
      shortName: clampString(config.shortName, 24),
      tagline: clampString(config.tagline, 160),
      description: clampString(config.description, 500),
      heroHeadline: clampString(config.heroHeadline || '', 120),
      heroSubheadline: clampString(config.heroSubheadline || '', 280),
      canonicalUrl: clampString(config.canonicalUrl, 200),
      whatsappNumber: config.whatsappNumber.replace(/\D/g, '').slice(0, 15),
      telephone: clampString(config.telephone, 24),
      publicContactEmail: clampString(config.publicContactEmail || '', 120),
      instagramUrl: clampString(config.instagramUrl, 200),
      socialLinks: sanitizeSocialLinks(config.socialLinks),
      shopAddress: clampString(config.shopAddress || '', 240),
      shopMapQuery: clampString(config.shopMapQuery || config.shopAddress || '', 240),
      serviceArea: clampString(config.serviceArea, 160),
      deliveryCutoffHour: Math.min(23, Math.max(0, Math.round(Number(config.deliveryCutoffHour) || 12))),
      christmasMode: Boolean(config.christmasMode),
      promoTickerEnabled: Boolean(config.promoTickerEnabled),
      promoTickerText: clampString(config.promoTickerText || '', 220),
      promoTickerLinkLabel: clampString(config.promoTickerLinkLabel || '', 40),
      promoTickerLinkUrl: clampString(config.promoTickerLinkUrl || '', 160),
      eventPopupEnabled: Boolean(config.eventPopupEnabled),
      eventPopupEyebrow: clampString(config.eventPopupEyebrow || '', 40),
      eventPopupTitle: clampString(config.eventPopupTitle || '', 100),
      eventPopupBody: clampString(config.eventPopupBody || '', 400),
      eventPopupImage: cleanPopupImage,
      eventPopupCtaLabel: clampString(config.eventPopupCtaLabel || '', 40),
      eventPopupCtaLink: clampString(config.eventPopupCtaLink || '', 160),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteConfig/main');
  }
}

// ---------------------------------------------------------------------------
// Admin CRUD: Custom Storefront Sections
// ---------------------------------------------------------------------------
export async function upsertSection(
  adminHash: string,
  section: Omit<CustomSection, 'id'> & { id?: string },
  isExisting: boolean,
): Promise<string> {
  const id = sanitizeId(section.id || `sec-${section.targetPage}-${slugify(section.heading) || Date.now()}`);
  const ref = doc(db, 'sections', id);
  const targetPage: SectionTargetPage = VALID_SECTION_PAGES.includes(section.targetPage)
    ? section.targetPage
    : 'home';
  const layout: SectionLayout = VALID_SECTION_LAYOUTS.includes(section.layout)
    ? section.layout
    : 'highlight';
  const theme: SectionTheme = VALID_SECTION_THEMES.includes(section.theme)
    ? section.theme
    : 'white';

  const payloadBase: Record<string, unknown> = {
    targetPage,
    layout,
    theme,
    eyebrow: clampString(section.eyebrow || '', 60),
    heading: clampString(section.heading, 120),
    body: clampString(section.body, 600),
    ctaLabel: clampString(section.ctaLabel || '', 50),
    ctaLink: clampString(section.ctaLink || '', 120),
    categoryFilter: clampString(section.categoryFilter || '', 50),
    sortOrder: Math.max(0, Math.min(1000, Number(section.sortOrder) || 0)),
    published: Boolean(section.published),
    updatedAt: serverTimestamp(),
  };

  if (section.imageUrl && section.imageUrl.trim().length > 0) {
    payloadBase.imageUrl = assertValidImage(section.imageUrl, 'Section image');
  } else {
    payloadBase.imageUrl = '';
  }

  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    if (isExisting) {
      batch.update(ref, payloadBase);
    } else {
      batch.set(ref, { ...payloadBase, createdAt: serverTimestamp() });
    }
    await batch.commit();
    return id;
  } catch (error) {
    handleFirestoreError(
      error,
      isExisting ? OperationType.UPDATE : OperationType.CREATE,
      `sections/${id}`,
    );
  }
}

export async function removeSection(adminHash: string, sectionId: string): Promise<void> {
  const id = sanitizeId(sectionId);
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    batch.delete(doc(db, 'sections', id));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `sections/${id}`);
  }
}

// ---------------------------------------------------------------------------
// Guest Order Inquiries (Zero PII stored — WhatsApp handles contact details)
// ---------------------------------------------------------------------------
export async function logGuestOrderInquiry(input: {
  kind: OrderKind;
  itemName: string;
  summary: string;
  tiers?: number;
  quantityLabel?: string;
  priceNgn?: number;
  deliveryType?: string;
  deliveryDate?: string;
  baseCakeRef?: string;
}): Promise<string | null> {
  const orderId = sanitizeId(`ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
  const payload: Record<string, unknown> = {
    kind: input.kind,
    itemName: clampString(input.itemName, 140),
    summary: clampString(input.summary, 800),
    status: 'pending' as OrderStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (typeof input.tiers === 'number') {
    payload.tiers = Math.max(1, Math.min(6, Math.round(input.tiers)));
  }
  if (input.quantityLabel) {
    payload.quantityLabel = clampString(input.quantityLabel, 60);
  }
  if (typeof input.priceNgn === 'number' && Number.isFinite(input.priceNgn)) {
    payload.priceNgn = Math.max(0, Math.min(100000000, Math.round(input.priceNgn)));
  }
  if (input.deliveryType) {
    payload.deliveryType = clampString(input.deliveryType, 40);
  }
  if (input.deliveryDate) {
    payload.deliveryDate = clampString(input.deliveryDate, 30);
  }
  if (input.baseCakeRef) {
    payload.baseCakeRef = clampString(input.baseCakeRef, 64);
  }

  try {
    await setDoc(doc(db, 'orders', orderId), payload);
    return orderId;
  } catch (error) {
    console.warn('Guest order log skipped:', error);
    return null;
  }
}

export async function listAllOrdersForAdmin(): Promise<OrderInquiry[]> {
  try {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        kind: (['custom_cake', 'treat', 'replica_cake', 'basket'].includes(String(data.kind))
          ? String(data.kind)
          : 'custom_cake') as OrderKind,
        itemName: String(data.itemName || ''),
        summary: String(data.summary || ''),
        tiers: typeof data.tiers === 'number' ? data.tiers : undefined,
        quantityLabel: typeof data.quantityLabel === 'string' ? data.quantityLabel : undefined,
        priceNgn: typeof data.priceNgn === 'number' ? data.priceNgn : undefined,
        deliveryType: typeof data.deliveryType === 'string' ? data.deliveryType : undefined,
        deliveryDate: typeof data.deliveryDate === 'string' ? data.deliveryDate : undefined,
        baseCakeRef: typeof data.baseCakeRef === 'string' ? data.baseCakeRef : undefined,
        status: (['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'].includes(
          String(data.status),
        )
          ? String(data.status)
          : 'pending') as OrderStatus,
        createdAt: (data.createdAt as Timestamp) || null,
        updatedAt: (data.updatedAt as Timestamp) || null,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function updateOrderStatusAdmin(
  adminHash: string,
  orderId: string,
  status: OrderStatus,
  priceNgn?: number,
): Promise<void> {
  const id = sanitizeId(orderId);
  const payload: Record<string, unknown> = {
    status,
    updatedAt: serverTimestamp(),
  };
  if (typeof priceNgn === 'number' && Number.isFinite(priceNgn)) {
    payload.priceNgn = Math.max(0, Math.min(100000000, Math.round(priceNgn)));
  }
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    batch.update(doc(db, 'orders', id), payload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${id}`);
  }
}

export async function removeOrderAdmin(adminHash: string, orderId: string): Promise<void> {
  const id = sanitizeId(orderId);
  try {
    const batch = writeBatch(db);
    stampGate(batch, adminHash);
    batch.delete(doc(db, 'orders', id));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `orders/${id}`);
  }
}
