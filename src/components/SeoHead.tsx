import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';
import { SEED_ROUTES } from '../data/cakes';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export default function SeoHead() {
  const { pathname } = useLocation();
  const { siteConfig, treats, faqs, cakes, publishedBlogs } = useCatalog();

  useEffect(() => {
    const origin = siteConfig.canonicalUrl.replace(/\/$/, '');
    const isBlogPost = pathname.startsWith('/blog/') && pathname.length > 6;
    const slug = isBlogPost ? pathname.replace('/blog/', '').replace(/\/$/, '') : '';
    const activePost = isBlogPost
      ? publishedBlogs.find((p) => p.slug === slug)
      : undefined;

    const matched = activePost
      ? {
          path: pathname,
          title: activePost.seoTitle || `${activePost.title} | ${siteConfig.businessName} Blog`,
          description: activePost.seoDescription || activePost.excerpt,
        }
      : SEED_ROUTES.find((r) => r.path === pathname) ||
        (pathname.startsWith('/admin')
          ? {
              path: '/admin',
              title: `Admin Studio | ${siteConfig.businessName}`,
              description: 'Passcode-protected CMS and catalog manager.',
            }
          : SEED_ROUTES[0]);

    const canonicalUrl = `${origin}${pathname === '/' ? '/' : pathname}`;

    document.title = matched.title;
    upsertMeta('name', 'description', matched.description);
    upsertMeta('property', 'og:title', matched.title);
    upsertMeta('property', 'og:description', matched.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:type', activePost ? 'article' : 'website');
    upsertMeta('property', 'og:site_name', siteConfig.businessName);
    upsertMeta('name', 'twitter:title', matched.title);
    upsertMeta('name', 'twitter:description', matched.description);
    upsertMeta(
      'name',
      'robots',
      pathname.startsWith('/admin')
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1',
    );
    upsertCanonical(canonicalUrl);

    const scriptId = 'probakes-dynamic-ldjson';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'Bakery',
        '@id': `${origin}/#bakery`,
        name: siteConfig.businessName,
        description: siteConfig.description,
        url: origin,
        telephone: siteConfig.telephone,
        email: siteConfig.publicContactEmail,
        image: siteConfig.heroImage,
        priceRange: siteConfig.priceRange,
        servesCuisine: 'Custom Cakes, Pastries, Donuts, Small Chops',
        areaServed: siteConfig.serviceArea,
        sameAs: [siteConfig.instagramUrl],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Everyday Treats',
          itemListElement: treats
            .filter((t) => t.available)
            .map((t) => ({
              '@type': 'Offer',
              price: t.priceNgn.toFixed(2),
              priceCurrency: 'NGN',
              availability: 'https://schema.org/InStock',
              url: `${origin}/order`,
              itemOffered: {
                '@type': 'Product',
                name: t.name,
                description: t.description,
                image: t.image.startsWith('data:') ? siteConfig.heroImage : t.image,
              },
            })),
        },
      },
      {
        '@type': 'SiteNavigationElement',
        name: SEED_ROUTES.filter((r) => r.sitelink).map((r) => r.navLabel),
        url: SEED_ROUTES.filter((r) => r.sitelink).map((r) => `${origin}${r.path}`),
      },
    ];

    if (activePost) {
      graph.push({
        '@type': 'BlogPosting',
        headline: activePost.title,
        description: activePost.seoDescription || activePost.excerpt,
        image: activePost.coverImage.startsWith('http')
          ? activePost.coverImage
          : `${origin}${activePost.coverImage}`,
        author: { '@type': 'Organization', name: activePost.author },
        publisher: { '@type': 'Organization', name: siteConfig.businessName },
        datePublished: activePost.publishedAt,
        dateModified: activePost.publishedAt,
        mainEntityOfPage: canonicalUrl,
      });
    } else if (pathname === '/blog') {
      graph.push({
        '@type': 'Blog',
        name: `${siteConfig.businessName} Journal`,
        url: `${origin}/blog`,
        blogPost: publishedBlogs.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          url: `${origin}/blog/${post.slug}`,
          datePublished: post.publishedAt,
        })),
      });
    }

    if (pathname === '/delivery' && faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      });
    }

    if (pathname === '/gallery' && cakes.length > 0) {
      graph.push({
        '@type': 'CollectionPage',
        name: 'Probakes Creations Cake Gallery',
        description: `${cakes.length} handcrafted cakes across multiple celebration collections.`,
      });
    }

    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }, [pathname, siteConfig, treats, faqs, cakes, publishedBlogs]);

  return null;
}
