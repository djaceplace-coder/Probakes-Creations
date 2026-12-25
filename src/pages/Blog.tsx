import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import SafeImage from '../components/SafeImage';
import { useCatalog } from '../context/CatalogContext';

export default function Blog() {
  const { publishedBlogs, blogCategories } = useCatalog();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');

  const categories = useMemo(() => {
    const dynamicNames = blogCategories.map((c) => c.name);
    const fromPosts = publishedBlogs.map((p) => p.category);
    return ['All', ...Array.from(new Set([...dynamicNames, ...fromPosts]))];
  }, [blogCategories, publishedBlogs]);

  const query = search.trim().toLowerCase();

  const filteredPosts = useMemo(() => {
    return publishedBlogs.filter((post) => {
      if (selectedCategory !== 'All' && post.category !== selectedCategory) return false;
      if (!query) return true;
      return (
        post.title.toLowerCase().includes(query) ||
        post.excerpt.toLowerCase().includes(query) ||
        post.category.toLowerCase().includes(query)
      );
    });
  }, [publishedBlogs, selectedCategory, query]);

  const leadPost =
    selectedCategory === 'All' && !query
      ? filteredPosts.find((p) => p.featured) || filteredPosts[0]
      : undefined;

  const gridPosts = leadPost
    ? filteredPosts.filter((p) => p.id !== leadPost.id)
    : filteredPosts;

  return (
    <div className="bg-[#FDF9FF] min-h-screen">
      {/* Distinct Editorial Masthead */}
      <section className="bg-white border-b border-plum-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-18">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-royal">
                <BookOpen className="w-3.5 h-3.5" />
                The Probakes Journal
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-royal-deep leading-[1.05]">
                Bakehouse <span className="font-calligraphy font-normal text-royal">Stories</span>
              </h1>
              <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
                Wedding cake sizing charts, flavor-pairing secrets, office treat checklists, and
                behind-the-scenes kitchen notes from Lagos.
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-plum-border bg-[#FDF9FF] text-sm text-ink focus:outline-none focus:border-royal"
              />
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors ${
                  selectedCategory === cat
                    ? 'bg-royal-deep border-royal-deep text-white'
                    : 'bg-white border-plum-border text-ink-muted hover:border-royal/40 hover:text-royal'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-14">
        {/* Featured Editorial Lead Story */}
        {leadPost && (
          <Link
            to={`/blog/${leadPost.slug}`}
            className="group grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-3xl bg-white border border-plum-border overflow-hidden hover:border-royal/40 hover:shadow-xl hover:shadow-royal/5 transition-all"
          >
            <div className="lg:col-span-7 aspect-[16/10] bg-orchid overflow-hidden">
              <SafeImage
                src={leadPost.coverImage}
                alt={leadPost.title}
                loading="eager"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="lg:col-span-5 p-6 sm:p-8 lg:pr-10 space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-royal">
                Featured · {leadPost.category}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-royal-deep leading-tight group-hover:text-royal transition-colors">
                {leadPost.title}
              </h2>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
                {leadPost.excerpt}
              </p>
              <p className="text-xs text-ink-muted">
                {leadPost.author} · {leadPost.publishedAt} · {leadPost.readTimeMinutes} min read
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-royal pt-1">
                Read full guide
                <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        )}

        {/* Editorial Article Grid */}
        {gridPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {gridPosts.map((post) => (
              <Link
                key={post.id}
                to={`/blog/${post.slug}`}
                className="group flex flex-col h-full rounded-2xl bg-white border border-plum-border overflow-hidden hover:border-royal/40 hover:shadow-lg hover:shadow-royal/5 transition-all"
              >
                <div className="aspect-[16/10] bg-orchid overflow-hidden">
                  <SafeImage
                    src={post.coverImage}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <p className="text-xs font-medium text-ink-muted">
                    {post.category} · {post.readTimeMinutes} min read
                  </p>
                  <h2 className="font-display text-xl font-bold text-royal-deep mt-2 leading-snug group-hover:text-royal transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-sm text-ink-muted mt-2.5 leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                  <div className="mt-auto pt-5 flex items-center justify-between text-xs text-ink-muted">
                    <span>{post.publishedAt}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-royal">
                      Read
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          !leadPost && (
            <div className="py-20 text-center space-y-3">
              <p className="font-display text-2xl text-royal-deep">No articles found</p>
              <p className="text-sm text-ink-muted">
                Try another category or clear your search query.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('All');
                }}
                className="px-5 py-2.5 rounded-xl bg-royal text-white font-semibold text-sm mt-2"
              >
                Show All Articles
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
}
