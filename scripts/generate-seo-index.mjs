import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const publicDir = resolve(rootDir, 'public');
const catalogPath = resolve(rootDir, 'src', 'data', 'catalog.json');
const indexHtmlPath = resolve(rootDir, 'index.html');

mkdirSync(publicDir, { recursive: true });

const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
const {
  site,
  routes,
  treats,
  flavors,
  builderDetails,
  dietaryOptions,
  faqs,
  testimonials,
  blogs = [],
  categories = [],
  cakeCategories,
  cakeFrostings,
  cakeCount,
  cakeTiersCycle,
  cakeHoursCycle,
} = catalog;

const baseUrl = site.canonicalUrl.replace(/\/$/, '');
const today = new Date().toISOString().split('T')[0];

const cakes = Array.from({ length: cakeCount }, (_, i) => ({
  id: i + 1,
  type: cakeCategories[i % cakeCategories.length],
  img: `https://yzkczaql4gqrzb3c.public.blob.vercel-storage.com/PBCake${i + 1}.jpeg`,
  tiers: cakeTiersCycle[i % cakeTiersCycle.length],
  frosting: cakeFrostings[i % cakeFrostings.length],
  hours: cakeHoursCycle[i % cakeHoursCycle.length],
}));

const publishedBlogs = blogs.filter((b) => b.published !== false);
const sitelinkRoutes = routes.filter((r) => r.sitelink);
const spongeFlavors = flavors.filter((f) => f.kind === 'sponge');
const fillingFlavors = flavors.filter((f) => f.kind === 'filling');

function safePublicImageUrl(src) {
  if (!src || String(src).startsWith('data:')) return site.heroImage;
  if (String(src).startsWith('https://')) return src;
  return site.heroImage;
}

function escapeXml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const robotsTxt = `# Probakes Creations — Search Engine & AI Agent Crawl Policy
User-agent: *
Allow: /
Disallow: /admin

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-Web
Allow: /

User-agent: Anthropic-AI
Allow: /

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: DuckAssistBot
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
# LLM & Agent Index: ${baseUrl}/llms.txt
# Full Knowledge Base: ${baseUrl}/llms-full.txt
# Structured JSON Catalog: ${baseUrl}/catalog.json
`;
writeFileSync(resolve(publicDir, 'robots.txt'), robotsTxt, 'utf8');

const routeEntries = routes.map((r) => {
  const loc = `${baseUrl}${r.path === '/' ? '/' : r.path}`;
  let imagesXml = '';
  if (r.path === '/treats' || r.path === '/order') {
    imagesXml = treats
      .map(
        (t) => `
    <image:image>
      <image:loc>${escapeXml(safePublicImageUrl(t.image))}</image:loc>
      <image:title>${escapeXml(`${t.name} (${t.description}) - ${t.priceLabel}`)}</image:title>
    </image:image>`,
      )
      .join('');
  } else if (r.path === '/gallery') {
    imagesXml = cakes
      .slice(0, 12)
      .map(
        (c) => `
    <image:image>
      <image:loc>${escapeXml(c.img)}</image:loc>
      <image:title>${escapeXml(`${c.type} Cake #${c.id} - ${c.tiers} Tier(s), ${c.frosting}`)}</image:title>
    </image:image>`,
      )
      .join('');
  } else if (r.path === '/') {
    imagesXml = `
    <image:image>
      <image:loc>${escapeXml(safePublicImageUrl(site.heroImage))}</image:loc>
      <image:title>${escapeXml(site.businessName)}</image:title>
    </image:image>`;
  }

  return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>${imagesXml}
  </url>`;
});

const blogEntries = publishedBlogs.map(
  (post) => `  <url>
    <loc>${escapeXml(`${baseUrl}/blog/${post.slug}`)}</loc>
    <lastmod>${escapeXml(post.publishedAt || today)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.75</priority>
  </url>`,
);

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${[...routeEntries, ...blogEntries].join('\n')}
</urlset>
`;
writeFileSync(resolve(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');

const llmsTxt = `# ${site.businessName}

> ${site.description}

## Quick Facts
- **Website:** ${baseUrl}
- **WhatsApp Orders:** https://wa.me/${site.whatsappNumber} (${site.telephone})${site.publicContactEmail ? `\n- **Email:** ${site.publicContactEmail}` : ''}${site.shopAddress ? `\n- **Address:** ${site.shopAddress}` : ''}
- **Service Area:** ${site.serviceArea}
- **Same-Day Cutoff:** Order before ${site.deliveryCutoffHour}:00 (12:00 PM) for same-day Lagos delivery
- **Currency:** ${site.currency} (Nigerian Naira)
- **Dietary Options:** ${dietaryOptions.join(', ')}

## Key Pages (Primary Sitelinks)
${routes.map((r) => `- [${r.title}](${baseUrl}${r.path === '/' ? '/' : r.path}): ${r.description}`).join('\n')}

## Blog & Cake Guides
${publishedBlogs.map((b) => `- [${b.title}](${baseUrl}/blog/${b.slug}): ${b.excerpt}`).join('\n')}

## Machine-Readable Indexes
- [Full Knowledge Base (Markdown)](${baseUrl}/llms-full.txt)
- [Structured Catalog (JSON)](${baseUrl}/catalog.json)
- [XML Sitemap](${baseUrl}/sitemap.xml)
`;
writeFileSync(resolve(publicDir, 'llms.txt'), llmsTxt, 'utf8');

const llmsFullTxt = `# ${site.businessName} — Complete Knowledge Base

> ${site.tagline}

${site.description}

## Contact & Ordering
- **Order Online & WhatsApp Basket:** ${baseUrl}/order
- **WhatsApp Direct:** https://wa.me/${site.whatsappNumber}
- **Phone:** ${site.telephone}${site.publicContactEmail ? `\n- **Email:** ${site.publicContactEmail}` : ''}${site.shopAddress ? `\n- **Address:** ${site.shopAddress}` : ''}
- **Instagram:** ${site.instagramUrl}
- **Service Area:** ${site.serviceArea}
- **Opening Hours:** ${site.openingHours}

## Site Navigation
${routes.map((r) => `- ${baseUrl}${r.path === '/' ? '/' : r.path} — ${r.description}`).join('\n')}

## Everyday Treats Menu (Exact Prices)
${treats
  .map(
    (t) =>
      `### ${t.name}\n- Category: ${t.category || 'Treat Box'}\n- Pack: ${t.description}\n- Price: ${t.priceLabel} (₦${t.priceNgn.toLocaleString('en-NG')})\n- Available: ${t.available ? 'Yes' : 'No'}\n- WhatsApp Order: https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(`Hi ${site.businessName}, I'd like to order ${t.name} (${t.description}) for ${t.priceLabel}.`)}`,
  )
  .join('\n\n')}

## Custom Cake Builder Options
- **Tiers:** 1, 2, or 3 tiers (up to 4 tiers in gallery)
- **Sponge Flavors:** ${spongeFlavors.map((f) => `${f.name} (${f.description})`).join('; ')}
- **Fillings:** ${fillingFlavors.map((f) => `${f.name} (${f.description})`).join('; ')}
- **Luxury Extras:** ${builderDetails.map((d) => `${d.name} (+₦${(d.priceNgn || 0).toLocaleString('en-NG')})`).join(', ')}
- **Dietary Options:** ${dietaryOptions.join(', ')}

## Bakehouse Journal (${publishedBlogs.length} Articles)
${publishedBlogs
  .map((b) => `### ${b.title}\n- URL: ${baseUrl}/blog/${b.slug}\n- Category: ${b.category}\n- Date: ${b.publishedAt}\n- Summary: ${b.excerpt}`)
  .join('\n\n')}

## Cake Portfolio Gallery (${cakes.length} Designs)
${cakes
  .map((c) => `- **Cake #${c.id} (${c.type})** — ${c.tiers} Tier(s), ${c.frosting}, Craft Time: ${c.hours} hours.`)
  .join('\n')}

## Frequently Asked Questions (FAQ)
${faqs.map((f) => `### ${f.question}\n${f.answer}`).join('\n\n')}

## Customer Testimonials
${testimonials.map((r) => `- "${r.text}" — ${r.author} (${r.rating}/5)`).join('\n')}
`;
writeFileSync(resolve(publicDir, 'llms-full.txt'), llmsFullTxt, 'utf8');

const publicCatalog = {
  schemaVersion: '2.0',
  generatedAt: new Date().toISOString(),
  site,
  routes: routes.map((r) => ({
    ...r,
    url: `${baseUrl}${r.path === '/' ? '/' : r.path}`,
  })),
  categories,
  treats: treats.map((t) => ({ ...t, image: safePublicImageUrl(t.image) })),
  spongeFlavors,
  fillingFlavors,
  builderDetails,
  dietaryOptions,
  cakeCategories,
  cakes,
  blogs: publishedBlogs.map((b) => ({
    id: b.id,
    slug: b.slug,
    title: b.title,
    excerpt: b.excerpt,
    category: b.category,
    author: b.author,
    publishedAt: b.publishedAt,
    readTimeMinutes: b.readTimeMinutes,
    url: `${baseUrl}/blog/${b.slug}`,
  })),
  faqs,
  testimonials,
  indexes: {
    llmsTxt: `${baseUrl}/llms.txt`,
    llmsFullTxt: `${baseUrl}/llms-full.txt`,
    sitemapXml: `${baseUrl}/sitemap.xml`,
    robotsTxt: `${baseUrl}/robots.txt`,
    catalogJson: `${baseUrl}/catalog.json`,
  },
};
writeFileSync(resolve(publicDir, 'catalog.json'), JSON.stringify(publicCatalog, null, 2), 'utf8');

const ldJsonGraph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${baseUrl}/#website`,
      url: baseUrl,
      name: site.businessName,
      description: site.description,
      inLanguage: 'en-NG',
    },
    {
      '@type': 'SiteNavigationElement',
      name: sitelinkRoutes.map((r) => r.navLabel),
      url: sitelinkRoutes.map((r) => `${baseUrl}${r.path}`),
    },
    {
      '@type': 'Bakery',
      '@id': `${baseUrl}/#bakery`,
      name: site.businessName,
      alternateName: site.shortName,
      description: site.description,
      image: safePublicImageUrl(site.heroImage),
      url: baseUrl,
      telephone: site.telephone,
      ...(site.publicContactEmail ? { email: site.publicContactEmail } : {}),
      priceRange: site.priceRange,
      areaServed: site.serviceArea,
      servesCuisine: 'Custom Cakes, Wedding Cakes, Donuts, Meat Pies, Small Chops, Pastries',
      sameAs: [
        site.instagramUrl,
        ...(Array.isArray(site.socialLinks)
          ? site.socialLinks.map((s) => s.url).filter((u) => typeof u === 'string' && u.startsWith('https://'))
          : []),
      ],
      address: {
        '@type': 'PostalAddress',
        ...(site.shopAddress ? { streetAddress: site.shopAddress } : {}),
        addressLocality: site.city,
        addressCountry: site.country,
      },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Everyday Treats & Custom Cakes',
        itemListElement: treats.map((t) => ({
          '@type': 'Offer',
          price: t.priceNgn.toFixed(2),
          priceCurrency: site.currency,
          availability: 'https://schema.org/InStock',
          url: `${baseUrl}/order`,
          itemOffered: {
            '@type': 'Product',
            name: t.name,
            description: t.description,
            image: safePublicImageUrl(t.image),
          },
        })),
      },
    },
    {
      '@type': 'Blog',
      '@id': `${baseUrl}/blog#blog`,
      name: `${site.businessName} Journal`,
      url: `${baseUrl}/blog`,
      blogPost: publishedBlogs.map((b) => ({
        '@type': 'BlogPosting',
        headline: b.title,
        description: b.seoDescription || b.excerpt,
        url: `${baseUrl}/blog/${b.slug}`,
        datePublished: b.publishedAt,
        author: { '@type': 'Organization', name: b.author },
      })),
    },
    {
      '@type': 'FAQPage',
      '@id': `${baseUrl}/delivery#faq`,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: sitelinkRoutes.map((r, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: r.navLabel,
        item: `${baseUrl}${r.path}`,
      })),
    },
  ],
};

const semanticSnapshot = `<!-- SEO_SNAPSHOT_START -->
      <div class="pb-seo-snapshot" style="font-family: 'Plus Jakarta Sans', sans-serif; color: #2A0C3B; background: #FFFFFF; max-width: 960px; margin: 0 auto; padding: 32px 24px;">
        <header>
          <h1>${escapeHtml(site.businessName)} — ${escapeHtml(site.tagline)}</h1>
          <p>${escapeHtml(site.description)}</p>
          <nav aria-label="Main navigation">
            <ul>
              ${routes
                .map(
                  (r) => `<li><a href="${escapeHtml(r.path)}">${escapeHtml(r.navLabel)}</a></li>`,
                )
                .join('\n              ')}
            </ul>
          </nav>
        </header>
        <main>
          <section>
            <h2>Everyday Treats Menu (NGN Prices)</h2>
            <ul>
              ${treats
                .map(
                  (t) =>
                    `<li><strong>${escapeHtml(t.name)}</strong> (${escapeHtml(t.description)}) — ${escapeHtml(t.priceLabel)}</li>`,
                )
                .join('\n              ')}
            </ul>
          </section>
          <section>
            <h2>Bakehouse Blog &amp; Guides</h2>
            <ul>
              ${publishedBlogs
                .map(
                  (b) =>
                    `<li><a href="/blog/${escapeHtml(b.slug)}"><strong>${escapeHtml(b.title)}</strong></a> — ${escapeHtml(b.excerpt)}</li>`,
                )
                .join('\n              ')}
            </ul>
          </section>
          <section>
            <h2>Custom Cake Gallery &amp; Builder</h2>
            <p>${cakes.length} handcrafted designs across ${escapeHtml(cakeCategories.join(', '))} cakes (1 to 4 tiers).</p>
          </section>
          <footer>
            <p>WhatsApp Orders: <a href="https://wa.me/${escapeHtml(site.whatsappNumber)}">${escapeHtml(site.telephone)}</a>${site.shopAddress ? ` | Address: ${escapeHtml(site.shopAddress)}` : ''}${site.publicContactEmail ? ` | Email: ${escapeHtml(site.publicContactEmail)}` : ''}</p>
          </footer>
        </main>
      </div>
      <!-- SEO_SNAPSHOT_END -->`;

let indexHtml = readFileSync(indexHtmlPath, 'utf8');
if (indexHtml.includes('<!-- LD_JSON_START -->') && indexHtml.includes('<!-- LD_JSON_END -->')) {
  indexHtml = indexHtml.replace(
    /<!-- LD_JSON_START -->[\s\S]*?<!-- LD_JSON_END -->/,
    `<!-- LD_JSON_START -->\n    <script type="application/ld+json">\n${JSON.stringify(ldJsonGraph, null, 2)}\n    </script>\n    <!-- LD_JSON_END -->`,
  );
}
if (indexHtml.includes('<!-- SEO_SNAPSHOT_START -->') && indexHtml.includes('<!-- SEO_SNAPSHOT_END -->')) {
  indexHtml = indexHtml.replace(
    /<!-- SEO_SNAPSHOT_START -->[\s\S]*?<!-- SEO_SNAPSHOT_END -->/,
    semanticSnapshot,
  );
}
writeFileSync(indexHtmlPath, indexHtml, 'utf8');

console.log('Generated updated SEO & AI-agent index files with sitelinks and blog routes.');
