import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Link2, Check, AlertTriangle, BookOpen } from 'lucide-react';
import api from '../api';
import { BlogNav, BlogFooter } from '../components/BlogLayout';

const slugifyHeading = (text) =>
  (text || '')
    .replace(/<[^>]*>/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-');

// Parse legacy Markdown posts into clean HTML
const parseMarkdown = (markdown) => {
  if (!markdown) return '';

  let html = markdown
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/^&gt;\s+(.*)$/gim, '<blockquote>$1</blockquote>')
    .replace(/^### (.*$)/gim, (_, p1) => `<h3 id="${slugifyHeading(p1)}">${p1}</h3>`)
    .replace(/^## (.*$)/gim, (_, p1) => `<h2 id="${slugifyHeading(p1)}">${p1}</h2>`)
    .replace(/^# (.*$)/gim, (_, p1) => `<h1 id="${slugifyHeading(p1)}">${p1}</h1>`)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1" />')
    .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/^\s*[-*+]\s+(.*)$/gim, '<li>$1</li>');

  const lines = html.split('\n');
  const result = [];
  let inList = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('<li')) {
      if (!inList) {
        result.push('<ul>');
        inList = true;
      }
      result.push(lines[i]);
    } else {
      if (inList) {
        result.push('</ul>');
        inList = false;
      }
      if (line.startsWith('<blockquote>')) {
        let quoteContent = line.replace('<blockquote>', '').replace('</blockquote>', '');
        let boxBg = 'bg-[#CCF4E8]/55 border-[#1A7A4A]';
        let alertLabel = 'NOTE';

        if (quoteContent.startsWith('[!NOTE]')) {
          quoteContent = quoteContent.replace('[!NOTE]', '').trim();
          boxBg = 'bg-[#ECEFE8] border-[#0B0F0C]';
          alertLabel = 'NOTE';
        } else if (quoteContent.startsWith('[!TIP]')) {
          quoteContent = quoteContent.replace('[!TIP]', '').trim();
          boxBg = 'bg-[#CCF4E8]/60 border-[#1A7A4A]';
          alertLabel = 'TIP';
        } else if (quoteContent.startsWith('[!WARNING]')) {
          quoteContent = quoteContent.replace('[!WARNING]', '').trim();
          boxBg = 'bg-[#FDE1D3]/70 border-[#9A3412]';
          alertLabel = 'WARNING';
        } else if (quoteContent.startsWith('[!IMPORTANT]')) {
          quoteContent = quoteContent.replace('[!IMPORTANT]', '').trim();
          boxBg = 'bg-[#E6F89C]/75 border-[#0B0F0C]';
          alertLabel = 'IMPORTANT';
        }

        result.push(
          `<div class="border-l-4 ${boxBg} p-4 my-6 rounded-r-2xl"><span class="block font-mono-labels text-[10px] font-semibold text-[#4E5851] uppercase tracking-wider mb-1">${alertLabel}</span><p class="text-[#0B0F0C] text-sm leading-relaxed m-0">${quoteContent}</p></div>`
        );
      } else if (line !== '' && !line.startsWith('<h') && !line.startsWith('<div')) {
        result.push(`<p>${lines[i]}</p>`);
      } else {
        result.push(lines[i]);
      }
    }
  }

  if (inList) result.push('</ul>');
  return result.join('\n');
};

/**
 * Normalizes both Tiptap HTML and Markdown into anchor-ready HTML + extracted TOC headings.
 */
const prepareArticleHtmlAndToc = (rawContent) => {
  if (!rawContent) return { html: '', headings: [] };
  const isHtml = rawContent.trim().startsWith('<');
  const baseHtml = isHtml ? rawContent : parseMarkdown(rawContent);

  const headings = [];
  const usedIds = new Set();

  const htmlWithIds = baseHtml.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (match, levelStr, attrs, inner) => {
    const level = Number(levelStr);
    const plainTitle = inner.replace(/<[^>]*>/g, '').trim();
    if (!plainTitle) return match;

    let baseId = slugifyHeading(plainTitle) || `section-${headings.length + 1}`;
    let uniqueId = baseId;
    let suffix = 2;
    while (usedIds.has(uniqueId)) {
      uniqueId = `${baseId}-${suffix++}`;
    }
    usedIds.add(uniqueId);
    headings.push({ title: plainTitle, id: uniqueId, level });

    if (/\bid\s*=/i.test(attrs)) {
      return match;
    }
    return `<h${level} id="${uniqueId}"${attrs}>${inner}</h${level}>`;
  });

  return { html: htmlWithIds, headings };
};

const FOUNDER_ENTITIES = {
  'omobolaji durojaiye': {
    name: 'Omobolaji Durojaiye',
    jobTitle: 'Co-Founder and CTO',
    sameAs: ['https://www.linkedin.com/in/omobolaji-durojaiye-527872294/', 'https://x.com/bjtolu'],
  },
  'temidayo aderibigbe': {
    name: 'Temidayo Aderibigbe',
    jobTitle: 'Co-Founder and CEO',
    sameAs: ['https://www.linkedin.com/in/temidayo-aderibigbe-897a1731b/'],
  },
  'euodia peleg': {
    name: 'Euodia Peleg',
    jobTitle: 'Co-Founder and CMO',
    sameAs: ['https://www.linkedin.com/in/euodia-peleg-388103415/'],
  },
};

const resolveAuthorEntity = (authorName) => {
  const norm = (authorName || '').toLowerCase().trim();
  if (norm.includes('bolaji') || norm.includes('durojaiye')) return FOUNDER_ENTITIES['omobolaji durojaiye'];
  if (norm.includes('temi') || norm.includes('aderibigbe')) return FOUNDER_ENTITIES['temidayo aderibigbe'];
  if (norm.includes('euodia') || norm.includes('peleg')) return FOUNDER_ENTITIES['euodia peleg'];
  return {
    name: authorName || 'Omobolaji Durojaiye',
    sameAs: ['https://www.linkedin.com/in/omobolaji-durojaiye-527872294/'],
  };
};

const ArticleDetail = () => {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [allPosts, setAllPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchPostAndRelated = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await api.get(`/api/blog/posts/${slug}`);
        if (!active) return;
        setPost(res.data);

        const allRes = await api.get('/api/blog/posts');
        if (!active) return;
        setAllPosts(Array.isArray(allRes.data) ? allRes.data : []);
      } catch {
        if (active) setError('Article not found or has been unpublished.');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchPostAndRelated();

    return () => {
      active = false;
      document.title = 'Kasi Blog | Playbooks, Seller Stories & Product Updates';
      ['article:published_time', 'article:section', 'article:author'].forEach((prop) => {
        const el = document.querySelector(`meta[property="${prop}"]`);
        if (el) el.remove();
      });
      const schemaScript = document.getElementById('article-jsonld');
      if (schemaScript) schemaScript.remove();
    };
  }, [slug]);

  useEffect(() => {
    if (!post) return;
    const canonicalUrl = `https://blog.usekasi.com/article/${post.slug}`;
    const title = `${post.title} | Kasi Blog`;
    const description = post.summary || 'Read the article on the Kasi Blog.';
    const image = post.featured_image || 'https://usekasi.com/kasi.png';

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
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:type', 'article');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', image);
    setMeta('name', 'twitter:url', canonicalUrl);
    setMeta('property', 'article:published_time', post.published_at || post.created_at);
    setMeta('property', 'article:section', post.category);
    setMeta('property', 'article:author', post.author_name);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    const authorEntity = resolveAuthorEntity(post.author_name);
    const articleSchema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.summary || post.title,
      datePublished: post.published_at || post.created_at,
      dateModified: post.updated_at || post.published_at || post.created_at,
      author: {
        '@type': 'Person',
        name: authorEntity.name,
        sameAs: authorEntity.sameAs,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Kasi AI',
        logo: { '@type': 'ImageObject', url: 'https://usekasi.com/kasi.png' },
      },
      mainEntityOfPage: canonicalUrl,
    };

    let schemaScript = document.getElementById('article-jsonld');
    if (!schemaScript) {
      schemaScript = document.createElement('script');
      schemaScript.id = 'article-jsonld';
      schemaScript.type = 'application/ld+json';
      document.head.appendChild(schemaScript);
    }
    schemaScript.textContent = JSON.stringify(articleSchema, null, 2);
  }, [post]);

  const { html: renderedHtml, headings } = useMemo(
    () => prepareArticleHtmlAndToc(post?.content || ''),
    [post?.content]
  );

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (error || (!loading && !post)) {
    return (
      <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] font-bloop flex flex-col justify-between">
        <BlogNav />
        <main className="flex-1 pt-36 pb-20 px-6 flex items-center justify-center">
          <div className="bg-white rounded-[36px] p-10 max-w-md w-full text-center shadow-[0_12px_40px_-16px_rgba(11,15,12,0.08)] space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#FEF3F2] text-[#D92D20] flex items-center justify-center mx-auto">
              <AlertTriangle size={22} />
            </div>
            <h2 className="font-display text-2xl text-[#0B0F0C]">Article not found</h2>
            <p className="text-sm text-[#4E5851]">{error || 'This article may have moved or been unpublished.'}</p>
            <Link to="/" className="pill-btn-dark px-6 py-3 text-sm inline-flex">
              <ArrowLeft size={15} /> Back to all articles
            </Link>
          </div>
        </main>
        <BlogFooter />
      </div>
    );
  }

  const relatedArticles = post ? allPosts.filter((p) => p.id !== post.id).slice(0, 2) : [];
  const shareTitle = post ? encodeURIComponent(post.title) : '';
  const shareUrl = encodeURIComponent(window.location.href);
  const linkedinShare = `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`;
  const twitterShare = `https://twitter.com/intent/tweet?text=${shareTitle}&url=${shareUrl}`;

  return (
    <div className="min-h-screen bg-[#F4F6F1] text-[#0B0F0C] font-bloop flex flex-col justify-between overflow-x-clip">
      <BlogNav />

      <main className="flex-1 pt-32 sm:pt-40 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1320px] mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#ECEFE8] hover:bg-white text-xs font-semibold text-[#0B0F0C] transition-all mb-8"
          >
            <ArrowLeft size={14} /> All articles
          </Link>

          {loading ? (
            <div className="space-y-8 animate-pulse">
              <div className="space-y-4 max-w-3xl">
                <div className="h-5 bg-[#ECEFE8] rounded-full w-44" />
                <div className="h-12 bg-[#ECEFE8] rounded-2xl w-11/12" />
                <div className="h-12 bg-[#ECEFE8] rounded-2xl w-2/3" />
              </div>
              <div className="bg-white rounded-[36px] p-8 h-[480px]" />
            </div>
          ) : (
            <>
              {/* Article Title Header */}
              <div className="space-y-5 pb-10 border-b border-[#E4E8DF]">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3.5 py-1 rounded-full bg-[#CCF4E8] text-[#0F5533] text-xs font-semibold">
                    {post.category}
                  </span>
                  <span className="font-mono-labels text-xs text-[#4E5851] uppercase">
                    {formatDate(post.published_at || post.created_at)} · {post.read_time} min read
                  </span>
                </div>

                <h1 className="font-display font-normal text-3xl sm:text-5xl lg:text-[54px] text-[#0B0F0C] tracking-[-0.036em] leading-[1.08] max-w-4xl">
                  {post.title}
                </h1>
              </div>

              {/* 3-Column Editorial Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-10 items-start">
                {/* Left Column: Sticky Author & Share */}
                <aside className="lg:col-span-3 lg:sticky lg:top-28 space-y-6">
                  <div className="bg-white rounded-[28px] p-5 shadow-[0_10px_30px_-14px_rgba(11,15,12,0.06)] space-y-5">
                    <div className="flex items-center gap-3.5">
                      {post.author_image ? (
                        <img
                          src={post.author_image}
                          alt={post.author_name}
                          className="w-12 h-12 rounded-full object-cover bg-[#ECEFE8] shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-[#CCF4E8] text-[#1A7A4A] flex items-center justify-center font-semibold text-base shrink-0">
                          {(post.author_name || 'K').charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0B0F0C] leading-tight truncate">
                          {post.author_name}
                        </p>
                        <p className="text-xs text-[#4E5851] mt-0.5 truncate">{post.author_role}</p>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#E4E8DF] space-y-2.5">
                      <span className="block font-mono-labels text-[10px] text-[#4E5851] uppercase tracking-wider">
                        Share article
                      </span>
                      <div className="flex items-center gap-2">
                        <a
                          href={linkedinShare}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-full bg-[#F4F6F1] hover:bg-[#DBF361] text-[#0B0F0C] flex items-center justify-center font-semibold text-xs transition-colors"
                          title="Share on LinkedIn"
                        >
                          in
                        </a>
                        <a
                          href={twitterShare}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-9 h-9 rounded-full bg-[#F4F6F1] hover:bg-[#DBF361] text-[#0B0F0C] flex items-center justify-center font-semibold text-xs transition-colors"
                          title="Share on X"
                        >
                          X
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyLink}
                          className={`inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                            copied ? 'bg-[#CCF4E8] text-[#0F5533]' : 'bg-[#F4F6F1] hover:bg-[#ECEFE8] text-[#0B0F0C]'
                          }`}
                          title="Copy link"
                        >
                          {copied ? <Check size={13} /> : <Link2 size={13} />}
                          <span>{copied ? 'Copied' : 'Copy link'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </aside>

                {/* Center Column: Article Body */}
                <div className="lg:col-span-6 space-y-8">
                  <div className="bg-white rounded-[36px] p-6 sm:p-10 shadow-[0_12px_40px_-16px_rgba(11,15,12,0.06)] space-y-8">
                    {post.featured_image && (
                      <div className="rounded-[24px] overflow-hidden max-h-[440px] bg-[#ECEFE8]">
                        <img src={post.featured_image} alt={post.title} className="w-full h-full object-cover" />
                      </div>
                    )}

                    {post.summary && (
                      <div className="bg-[#CCF4E8]/55 rounded-[24px] p-6">
                        <span className="block font-mono-labels text-[10.5px] font-semibold text-[#0F5533] uppercase tracking-wider mb-2">
                          Key Takeaway
                        </span>
                        <p className="text-[#0B0F0C] text-base leading-relaxed">{post.summary}</p>
                      </div>
                    )}

                    <article
                      className="prose max-w-none select-text"
                      dangerouslySetInnerHTML={{ __html: renderedHtml }}
                    />
                  </div>

                  {/* Related Articles */}
                  {relatedArticles.length > 0 && (
                    <div className="pt-4 space-y-5">
                      <h3 className="font-display text-2xl text-[#0B0F0C] tracking-[-0.02em]">
                        More dispatches from Kasi
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {relatedArticles.map((rel) => (
                          <Link
                            key={rel.id}
                            to={`/article/${rel.slug}`}
                            className="group flex flex-col bg-white rounded-[28px] p-4 shadow-[0_10px_32px_-16px_rgba(11,15,12,0.06)] hover:-translate-y-0.5 transition-all"
                          >
                            <div className="w-full aspect-[16/10] bg-[#ECEFE8] rounded-[18px] overflow-hidden">
                              {rel.featured_image ? (
                                <img
                                  src={rel.featured_image}
                                  alt={rel.title}
                                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[#4E5851]">
                                  <BookOpen size={22} />
                                </div>
                              )}
                            </div>
                            <div className="pt-3.5 px-1 space-y-1.5">
                              <span className="font-mono-labels text-[10px] text-[#1A7A4A] uppercase tracking-wider">
                                {rel.category}
                              </span>
                              <h4 className="font-display font-medium text-base text-[#0B0F0C] leading-snug group-hover:text-[#1A7A4A] transition-colors line-clamp-2">
                                {rel.title}
                              </h4>
                              <span className="block font-mono-labels text-[10.5px] text-[#4E5851]">
                                {formatDate(rel.published_at || rel.created_at)}
                              </span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Signature Dark + Lime Kasi CTA Card (matches usekasi.com FinalCtaSection) */}
                  <div className="bg-[#0B0F0C] text-white rounded-[36px] p-8 sm:p-10 relative overflow-hidden">
                    <div className="relative z-10 space-y-4">
                      <span className="inline-block font-mono-labels text-[11px] uppercase tracking-wider px-3 py-1 rounded-full bg-white/10 text-[#DBF361]">
                        AI Sales Operating System
                      </span>
                      <h3 className="font-display font-normal text-2xl sm:text-3xl tracking-[-0.03em] leading-tight">
                        Turn your WhatsApp & Instagram DMs into settled orders.
                      </h3>
                      <p className="text-white/70 text-sm sm:text-[15px] leading-relaxed max-w-lg">
                        Kasi answers buyers 24/7, negotiates within your price rules, calculates road-distance delivery fees, verifies Paystack checkout, and queues paid orders for fulfilment.
                      </p>
                      <div className="pt-2 flex flex-wrap items-center gap-3">
                        <a href="https://usekasi.com/signup" className="pill-btn-lime px-6 py-3 text-sm">
                          <span>Start free</span>
                          <ArrowRight size={15} />
                        </a>
                        <a
                          href="https://usekasi.com/try"
                          className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white text-sm font-medium transition-colors"
                        >
                          <span>Try live demo</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Sticky Table of Contents */}
                <aside className="lg:col-span-3 lg:sticky lg:top-28 h-fit hidden lg:block">
                  {headings.length > 0 && (
                    <div className="bg-white rounded-[28px] p-5 shadow-[0_10px_30px_-14px_rgba(11,15,12,0.06)] space-y-3.5">
                      <span className="block font-mono-labels text-[10px] font-semibold text-[#4E5851] uppercase tracking-wider">
                        On this page
                      </span>
                      <nav className="border-l border-[#E4E8DF] pl-3.5 space-y-2.5 text-xs font-medium text-[#4E5851]">
                        {headings.map((heading, index) => (
                          <a
                            key={index}
                            href={`#${heading.id}`}
                            className={`block hover:text-[#0B0F0C] transition-colors leading-snug ${
                              heading.level === 3 ? 'pl-3 text-[11.5px]' : ''
                            }`}
                          >
                            {heading.title}
                          </a>
                        ))}
                      </nav>
                    </div>
                  )}
                </aside>
              </div>
            </>
          )}
        </div>
      </main>

      <BlogFooter />
    </div>
  );
};

export default ArticleDetail;
