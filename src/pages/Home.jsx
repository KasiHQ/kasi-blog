import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search, Rss, AlertTriangle, ArrowRight, ArrowUpRight, X } from 'lucide-react';
import api from '../api';
import { BlogNav, BlogFooter } from '../components/BlogLayout';

const CATEGORIES = [
  'All articles',
  'Announcements',
  'Product Updates',
  'How It Works',
  'Vendor Stories',
  'AI & Commerce',
  'For Founders',
];

const CATEGORY_PILL_STYLES = {
  Announcements: 'bg-[#E6F89C] text-[#0B0F0C]',
  'Product Updates': 'bg-[#CCF4E8] text-[#0F5533]',
  'How It Works': 'bg-[#ECEFE8] text-[#0B0F0C]',
  'Vendor Stories': 'bg-[#FDE1D3] text-[#7C2D12]',
  'AI & Commerce': 'bg-[#CCF4E8] text-[#0F5533]',
  'For Founders': 'bg-[#E6F89C] text-[#0B0F0C]',
};

const getCategoryBadgeClass = (cat) => CATEGORY_PILL_STYLES[cat] || 'bg-[#ECEFE8] text-[#0B0F0C]';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('All articles');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await api.get('/api/blog/posts');
      setPosts(Array.isArray(res.data) ? res.data : []);
    } catch {
      setError('Failed to load blog articles. Please check your network connection.');
    } finally {
      setLoading(false);
    }
  };

  const updateMetaTags = (metadata) => {
    const { title, description, url, image, type = 'website' } = metadata;
    document.title = title;

    const setMeta = (attrName, attrValue, content) => {
      if (!content) return;
      let element = document.querySelector(`meta[${attrName}="${attrValue}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attrName, attrValue);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:type', type);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', image);
    setMeta('name', 'twitter:url', url);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);
  };

  useEffect(() => {
    fetchPosts();
    updateMetaTags({
      title: 'Kasi Blog | Playbooks, Seller Stories & Product Updates',
      description:
        'Read tutorials, vendor success stories, founder updates, and thought leadership on AI and social commerce in Africa from the Kasi team.',
      url: window.location.href,
      image: `${window.location.origin}/kasi.png`,
    });
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, searchQuery]);

  const filteredPosts = posts.filter((post) => {
    const matchesCategory =
      activeCategory === 'All articles' ||
      (post.category || '').toLowerCase() === activeCategory.toLowerCase();

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (post.title || '').toLowerCase().includes(q) ||
      (post.summary && post.summary.toLowerCase().includes(q)) ||
      (post.content || '').toLowerCase().includes(q);

    return matchesCategory && matchesSearch;
  });

  const isUnfiltered = activeCategory === 'All articles' && searchQuery.trim() === '';
  const heroPost = isUnfiltered && filteredPosts.length > 0 ? filteredPosts[0] : null;
  const displayPosts = heroPost ? filteredPosts.slice(1) : filteredPosts;

  const postsPerPage = 12;
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentGridPosts = displayPosts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(displayPosts.length / postsPerPage);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] font-bloop flex flex-col justify-between overflow-x-clip">
      <BlogNav />

      <main className="flex-1 pt-32 sm:pt-40 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1320px] mx-auto space-y-10 sm:space-y-12">
          {/* Editorial Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-2">
            <div className="max-w-2xl">
              <span className="font-mono-labels text-xs uppercase tracking-wider text-[#4E5851] block mb-3">
                Endogenous · Kasi Journal
              </span>
              <h1 className="font-display font-normal text-4xl sm:text-5xl lg:text-[56px] text-[#0B0F0C] tracking-[-0.036em] leading-[1.06]">
                Playbooks, seller stories & product dispatches.
              </h1>
              <p className="mt-4 text-base sm:text-lg text-[#4E5851] leading-relaxed">
                Field notes on building AI agents for African social commerce — from WhatsApp negotiation mechanics to merchant fulfilment operations.
              </p>
            </div>

            {/* Search Pill + RSS */}
            <div className="flex items-center gap-2.5 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-72">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4E5851]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-full bg-white border border-[#E4E8DF] text-sm text-[#0B0F0C] placeholder-[#8A948D] focus:outline-none focus:border-[#1A7A4A] focus:ring-2 focus:ring-[#1A7A4A]/15 transition-all shadow-2xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4E5851] hover:text-[#0B0F0C] cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <a
                href="/feed"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white border border-[#E4E8DF] text-[#4E5851] hover:text-[#0B0F0C] hover:bg-[#ECEFE8] flex items-center justify-center transition-colors shrink-0 shadow-2xs"
                title="RSS Feed"
              >
                <Rss size={16} />
              </a>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-[13px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#0B0F0C] text-white shadow-2xs'
                      : 'bg-[#ECEFE8]/85 text-[#4E5851] hover:text-[#0B0F0C] hover:bg-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {error && (
            <div className="p-5 bg-[#FEF3F2] text-[#D92D20] rounded-[24px] flex items-center gap-3 border border-[#D92D20]/15 max-w-2xl">
              <AlertTriangle className="shrink-0" size={20} />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="space-y-10 animate-pulse">
              <div className="bg-white rounded-[36px] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-7 aspect-[16/10] rounded-[26px] bg-[#ECEFE8]" />
                <div className="lg:col-span-5 space-y-4">
                  <div className="h-6 w-28 rounded-full bg-[#ECEFE8]" />
                  <div className="h-9 w-11/12 rounded-2xl bg-[#ECEFE8]" />
                  <div className="h-9 w-3/4 rounded-2xl bg-[#ECEFE8]" />
                  <div className="h-4 w-full rounded-full bg-[#ECEFE8]" />
                  <div className="h-4 w-2/3 rounded-full bg-[#ECEFE8]" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white rounded-[32px] p-5 space-y-4">
                    <div className="w-full aspect-[16/10] rounded-[22px] bg-[#ECEFE8]" />
                    <div className="h-5 w-24 rounded-full bg-[#ECEFE8]" />
                    <div className="h-6 w-5/6 rounded-xl bg-[#ECEFE8]" />
                    <div className="h-4 w-full rounded-full bg-[#ECEFE8]" />
                  </div>
                ))}
              </div>
            </div>
          ) : filteredPosts.length === 0 ? (
            /* Warm On-Brand Empty State */
            <div className="bg-white rounded-[36px] p-10 sm:p-16 text-center shadow-[0_12px_40px_-16px_rgba(11,15,12,0.06)] max-w-3xl mx-auto space-y-5">
              <div className="w-14 h-14 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center mx-auto">
                <BookOpen size={24} />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl text-[#0B0F0C] tracking-[-0.03em]">
                {posts.length === 0
                  ? 'Fresh stories from the Kasi team are on the way.'
                  : 'No articles matched your filter.'}
              </h2>
              <p className="text-sm sm:text-base text-[#4E5851] max-w-md mx-auto leading-relaxed">
                {posts.length === 0
                  ? 'We are preparing deep dives on social DM sales automation, distance-priced delivery, and real merchant case studies across Nigeria.'
                  : 'Try clearing your search query or switching back to all categories.'}
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                {posts.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCategory('All articles');
                      setSearchQuery('');
                    }}
                    className="pill-btn-dark px-6 py-3 text-sm cursor-pointer"
                  >
                    View all articles
                  </button>
                ) : (
                  <>
                    <a href="https://usekasi.com/try" className="pill-btn-dark px-6 py-3 text-sm">
                      <span>Try live Kasi demo</span>
                      <ArrowRight size={15} />
                    </a>
                    <a href="https://usekasi.com/how-it-works" className="pill-btn-pale px-6 py-3 text-sm">
                      <span>See how Kasi works</span>
                      <ArrowUpRight size={15} />
                    </a>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-12">
              {/* Featured Hero Article (Split Editorial Card matching usekasi.com) */}
              {heroPost && (
                <Link
                  to={`/article/${heroPost.slug}`}
                  className="group bg-white rounded-[36px] p-5 sm:p-8 shadow-[0_12px_40px_-16px_rgba(11,15,12,0.06)] hover:shadow-[0_20px_54px_-16px_rgba(11,15,12,0.12)] transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center"
                >
                  <div className="lg:col-span-7 w-full aspect-[16/10] rounded-[26px] bg-[#ECEFE8] overflow-hidden relative">
                    {heroPost.featured_image ? (
                      <img
                        src={heroPost.featured_image}
                        alt={heroPost.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#0B0F0C] via-[#13291E] to-[#1A7A4A] flex flex-col justify-between p-8 text-white">
                        <span className="font-mono-labels text-[11px] uppercase tracking-wider text-[#DBF361]">
                          Featured Dispatch
                        </span>
                        <p className="font-display text-2xl sm:text-3xl text-white/90 leading-snug line-clamp-3">
                          {heroPost.title}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-5 flex flex-col justify-between space-y-5 px-1 sm:px-2">
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${getCategoryBadgeClass(
                            heroPost.category
                          )}`}
                        >
                          {heroPost.category}
                        </span>
                        <span className="font-mono-labels text-[11px] text-[#4E5851] uppercase">
                          {formatDate(heroPost.published_at || heroPost.created_at)} · {heroPost.read_time} min read
                        </span>
                      </div>

                      <h2 className="font-display font-medium text-2xl sm:text-3xl lg:text-[34px] text-[#0B0F0C] tracking-[-0.03em] leading-[1.15] group-hover:text-[#1A7A4A] transition-colors">
                        {heroPost.title}
                      </h2>

                      {heroPost.summary && (
                        <p className="text-[#4E5851] text-[15.5px] leading-relaxed line-clamp-3">
                          {heroPost.summary}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-[#E4E8DF] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {heroPost.author_image ? (
                          <img
                            src={heroPost.author_image}
                            alt={heroPost.author_name}
                            className="w-10 h-10 rounded-full object-cover bg-[#ECEFE8]"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center font-semibold text-sm">
                            {(heroPost.author_name || 'K').charAt(0)}
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-semibold text-[#0B0F0C] leading-none">{heroPost.author_name}</p>
                          <p className="text-xs text-[#4E5851] mt-1">{heroPost.author_role}</p>
                        </div>
                      </div>

                      <span className="w-9 h-9 rounded-full bg-[#ECEFE8] group-hover:bg-[#DBF361] text-[#0B0F0C] flex items-center justify-center transition-colors shrink-0">
                        <ArrowRight size={16} />
                      </span>
                    </div>
                  </div>
                </Link>
              )}

              {/* Grid of Articles */}
              {currentGridPosts.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {currentGridPosts.map((post) => (
                    <Link
                      key={post.id}
                      to={`/article/${post.slug}`}
                      className="group flex flex-col bg-white rounded-[32px] p-5 shadow-[0_12px_40px_-16px_rgba(11,15,12,0.06)] hover:shadow-[0_20px_50px_-16px_rgba(11,15,12,0.12)] hover:-translate-y-1 transition-all duration-300"
                    >
                      <div className="w-full aspect-[16/10] bg-[#ECEFE8] overflow-hidden relative rounded-[22px]">
                        {post.featured_image ? (
                          <img
                            src={post.featured_image}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#4E5851] bg-[#ECEFE8]">
                            <BookOpen size={28} />
                          </div>
                        )}
                      </div>

                      <div className="pt-5 flex-1 flex flex-col justify-between space-y-4 px-1">
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-3 py-1 rounded-full text-[11px] font-semibold ${getCategoryBadgeClass(
                                post.category
                              )}`}
                            >
                              {post.category}
                            </span>
                            <span className="font-mono-labels text-[11px] text-[#4E5851]">
                              {post.read_time} min
                            </span>
                          </div>

                          <h3 className="font-display font-medium text-xl text-[#0B0F0C] leading-snug tracking-[-0.02em] group-hover:text-[#1A7A4A] transition-colors line-clamp-2">
                            {post.title}
                          </h3>

                          {post.summary && (
                            <p className="text-[#4E5851] text-sm line-clamp-2 leading-relaxed">{post.summary}</p>
                          )}
                        </div>

                        <div className="flex items-center gap-3 pt-3.5 border-t border-[#E4E8DF]">
                          {post.author_image ? (
                            <img
                              src={post.author_image}
                              alt={post.author_name}
                              className="w-8 h-8 rounded-full object-cover shrink-0 bg-[#ECEFE8]"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center font-semibold text-xs shrink-0">
                              {(post.author_name || 'K').charAt(0)}
                            </div>
                          )}
                          <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                            <div className="truncate">
                              <p className="text-xs font-semibold text-[#0B0F0C] leading-none truncate">
                                {post.author_name}
                              </p>
                              <p className="text-[11px] text-[#4E5851] mt-0.5 truncate">{post.author_role}</p>
                            </div>
                            <span className="font-mono-labels text-[10.5px] text-[#4E5851] shrink-0">
                              {formatDate(post.published_at || post.created_at)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage((prev) => Math.max(prev - 1, 1));
                      window.scrollTo({ top: 280, behavior: 'smooth' });
                    }}
                    disabled={currentPage === 1}
                    className="pill-btn-pale px-5 py-2.5 text-xs disabled:opacity-45 cursor-pointer"
                  >
                    Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => {
                        setCurrentPage(page);
                        window.scrollTo({ top: 280, behavior: 'smooth' });
                      }}
                      className={`w-9 h-9 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                        currentPage === page
                          ? 'bg-[#0B0F0C] text-white'
                          : 'bg-white text-[#4E5851] hover:bg-[#ECEFE8]'
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages));
                      window.scrollTo({ top: 280, behavior: 'smooth' });
                    }}
                    disabled={currentPage === totalPages}
                    className="pill-btn-pale px-5 py-2.5 text-xs disabled:opacity-45 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <BlogFooter />
    </div>
  );
};

export default Home;
