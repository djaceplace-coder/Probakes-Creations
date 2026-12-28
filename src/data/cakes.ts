import catalog from './catalog.json';
import heroCakeImg from '../assets/images/hero_celebration_cake_1798177918194.jpg';
import treatsSpreadImg from '../assets/images/artisan_treats_spread_1798177917507.jpg';
import builderStudioImg from '../assets/images/builder_studio_cake_1798177916703.jpg';
import blogWeddingImg from '../assets/images/blog_wedding_cake_1798177918110.jpg';
import blogIngredientsImg from '../assets/images/blog_baking_ingredients_1798177916797.jpg';

export interface CakeItem {
  id: number;
  docId: string;
  type: string;
  img: string;
  tiers: number;
  frosting: string;
  hours: number;
  priceNgn?: number;
  featured?: boolean;
}

export interface TreatItem {
  id: string;
  name: string;
  description: string;
  category?: string;
  priceNgn: number;
  priceLabel: string;
  image: string;
  available: boolean;
  sortOrder: number;
}

export interface FlavorItem {
  id: string;
  name: string;
  kind: 'sponge' | 'filling';
  color: string;
  accentColor: string;
  description: string;
  sortOrder: number;
}

export interface CategoryItem {
  id: string;
  name: string;
  scope: 'cake' | 'treat' | 'blog';
  sortOrder: number;
}

export interface BlogBlock {
  id: string;
  type: 'paragraph' | 'heading' | 'quote' | 'list' | 'image';
  text?: string;
  items?: string[];
  imageUrl?: string;
  caption?: string;
}

export interface BlogGalleryImage {
  id: string;
  url: string;
  caption?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  coverImage: string;
  readTimeMinutes: number;
  publishedAt: string;
  published: boolean;
  featured?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  ctaLabel?: string;
  ctaLink?: string;
  postKind?: 'article' | 'event';
  eventDate?: string;
  eventLocation?: string;
  eventHighlights?: string;
  gallery?: BlogGalleryImage[];
  blocks: BlogBlock[];
}

export type SectionTargetPage =
  | 'home'
  | 'order'
  | 'treats'
  | 'gallery'
  | 'builder'
  | 'flavors'
  | 'delivery'
  | 'blog';

export type SectionLayout = 'highlight' | 'cards' | 'banner' | 'split';
export type SectionTheme = 'white' | 'orchid' | 'blush' | 'royal';

export interface CustomSection {
  id: string;
  targetPage: SectionTargetPage;
  layout: SectionLayout;
  theme: SectionTheme;
  eyebrow?: string;
  heading: string;
  body: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaLink?: string;
  categoryFilter?: string;
  sortOrder: number;
  published: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
}

export interface TestimonialItem {
  id: string;
  text: string;
  author: string;
  rating: number;
  sortOrder: number;
}

export interface RouteMeta {
  path: string;
  navLabel: string;
  title: string;
  description: string;
  changefreq: string;
  priority: string;
  sitelink?: boolean;
}

export interface SocialLink {
  id: string;
  platform: 'instagram' | 'tiktok' | 'facebook' | 'x' | 'youtube' | 'pinterest' | 'website' | 'other';
  label: string;
  url: string;
}

export interface SiteConfig {
  businessName: string;
  shortName: string;
  tagline: string;
  description: string;
  canonicalUrl: string;
  whatsappNumber: string;
  telephone: string;
  publicContactEmail: string;
  instagramUrl: string;
  socialLinks?: SocialLink[];
  shopAddress?: string;
  shopMapQuery?: string;
  priceRange: string;
  currency: string;
  country: string;
  city: string;
  serviceArea: string;
  deliveryCutoffHour: number;
  heroImage: string;
  openingHours: string;
  heroHeadline?: string;
  heroSubheadline?: string;
  christmasMode?: boolean;
  promoTickerEnabled?: boolean;
  promoTickerText?: string;
  promoTickerLinkLabel?: string;
  promoTickerLinkUrl?: string;
  eventPopupEnabled?: boolean;
  eventPopupEyebrow?: string;
  eventPopupTitle?: string;
  eventPopupBody?: string;
  eventPopupImage?: string;
  eventPopupCtaLabel?: string;
  eventPopupCtaLink?: string;
}

const LOCAL_ASSET_MAP: Record<string, string> = {
  '/src/assets/images/hero_celebration_cake_1798177918194.jpg': heroCakeImg,
  '/src/assets/images/artisan_treats_spread_1798177917507.jpg': treatsSpreadImg,
  '/src/assets/images/builder_studio_cake_1798177916703.jpg': builderStudioImg,
  '/src/assets/images/blog_wedding_cake_1798177918110.jpg': blogWeddingImg,
  '/src/assets/images/blog_baking_ingredients_1798177916797.jpg': blogIngredientsImg,
};

function resolveAssetUrl(src: string): string {
  return LOCAL_ASSET_MAP[src] || src;
}

export const SITE_CONFIG: SiteConfig = catalog.site;
export const SEED_ROUTES: RouteMeta[] = catalog.routes;
export const BUILDER_DETAILS = catalog.builderDetails;
export const DIETARY_OPTIONS = catalog.dietaryOptions;

export const SEED_CATEGORIES: CategoryItem[] = catalog.categories.map((c) => ({
  ...c,
  scope: c.scope === 'cake' || c.scope === 'blog' ? c.scope : 'treat',
}));

export const SEED_CAKES: CakeItem[] = Array.from({ length: catalog.cakeCount }, (_, i) => {
  const tiers = catalog.cakeTiersCycle[i % catalog.cakeTiersCycle.length];
  return {
    id: i + 1,
    docId: `cake-${i + 1}`,
    type: catalog.cakeCategories[i % catalog.cakeCategories.length],
    img: `https://yzkczaql4gqrzb3c.public.blob.vercel-storage.com/PBCake${i + 1}.jpeg`,
    tiers,
    frosting: catalog.cakeFrostings[i % catalog.cakeFrostings.length],
    hours: catalog.cakeHoursCycle[i % catalog.cakeHoursCycle.length],
    priceNgn: 35000 + (tiers - 1) * 32000,
    featured: i < 6,
  };
});

export const CAKES = SEED_CAKES;
export const SEED_TREATS: TreatItem[] = catalog.treats;
export const SEED_FLAVORS: FlavorItem[] = catalog.flavors.map((f) => ({
  ...f,
  kind: f.kind === 'filling' ? 'filling' : 'sponge',
}));
export const SEED_FAQS: FaqItem[] = catalog.faqs;
export const SEED_TESTIMONIALS: TestimonialItem[] = catalog.testimonials;
export const SEED_BLOGS: BlogPost[] = catalog.blogs.map((b) => ({
  ...b,
  coverImage: resolveAssetUrl(b.coverImage),
  blocks: b.blocks.map((block): BlogBlock => {
    const type: BlogBlock['type'] =
      block.type === 'heading' ||
      block.type === 'quote' ||
      block.type === 'list' ||
      block.type === 'image'
        ? block.type
        : 'paragraph';
    const clean: BlogBlock = { id: block.id, type };
    if ('text' in block && typeof block.text === 'string') {
      clean.text = block.text;
    }
    if ('items' in block && Array.isArray(block.items)) {
      clean.items = block.items;
    }
    if ('imageUrl' in block && typeof block.imageUrl === 'string') {
      clean.imageUrl = resolveAssetUrl(block.imageUrl);
    }
    if ('caption' in block && typeof block.caption === 'string') {
      clean.caption = block.caption;
    }
    return clean;
  }),
}));

export const BRAND_ASSETS = {
  iconLogo: '/assets/aistudio/probakes_icon_transparent.png',
  iconLogoLight: '/assets/aistudio/probakes_icon_light.png',
  wordmarkLogo: '/assets/aistudio/probakes_wordmark_transparent.png',
  heroCake: heroCakeImg,
  treatsSpread: treatsSpreadImg,
  builderStudio: builderStudioImg,
  blogWedding: blogWeddingImg,
  blogIngredients: blogIngredientsImg,
};
