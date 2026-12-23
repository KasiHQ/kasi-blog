import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Copy, Check, Instagram, Linkedin } from 'lucide-react';

const MAIN_SITE = 'https://usekasi.com';

export function KasiBrandMark({ theme = 'light', size = 32, showBlogBadge = true }) {
  const isDark = theme === 'dark';
  return (
    <div className="inline-flex items-center gap-2.5 shrink-0">
      <img
        src="/kasi.png"
        alt="Kasi logo"
        width={size}
        height={size}
        className="select-none object-contain"
        style={{ width: `${size}px`, height: `${size}px` }}
      />
      <span
        className={`font-display font-semibold tracking-[-0.03em] select-none leading-none lowercase ${
          isDark ? 'text-white' : 'text-[#0B0F0C]'
        }`}
        style={{ fontSize: `${Math.round(size * 0.78)}px` }}
      >
        kasi
      </span>
      {showBlogBadge && (
        <span
          className={`font-mono-labels text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full font-medium select-none ${
            isDark ? 'bg-white/10 text-[#DBF361]' : 'bg-[#ECEFE8] text-[#4E5851]'
          }`}
        >
          blog
        </span>
      )}
    </div>
  );
}

export function BlogNav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { label: 'Features', href: `${MAIN_SITE}/features`, external: true },
    { label: 'How it works', href: `${MAIN_SITE}/how-it-works`, external: true },
    { label: 'Market', href: `${MAIN_SITE}/market`, external: true },
    { label: 'Pricing', href: `${MAIN_SITE}/pricing`, external: true },
    { label: 'About', href: `${MAIN_SITE}/about`, external: true },
    { label: 'Blog', href: '/', external: false, active: true },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'py-2.5 sm:py-3 bg-[#F4F6F1]/85 backdrop-blur-xl' : 'py-4 sm:py-5 bg-transparent'
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Kasi Logo + blog pill */}
          <Link
            to="/"
            className="inline-flex items-center rounded-full py-1 px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
          >
            <KasiBrandMark size={32} showBlogBadge={true} />
          </Link>

          {/* Center: Floating Soft Pill Nav (Identical to usekasi.com NewNav) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 bg-[#ECEFE8]/92 backdrop-blur-md px-2.5 py-1.5 rounded-full shadow-[0_2px_14px_rgba(11,15,12,0.04)]"
          >
            {navItems.map((item) =>
              item.external ? (
                <a
                  key={item.label}
                  href={item.href}
                  className="px-4 py-2 rounded-full text-[14px] font-medium text-[#0B0F0C]/80 hover:text-[#0B0F0C] hover:bg-white/75 transition-all"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  to={item.href}
                  className="px-4 py-2 rounded-full text-[14px] font-medium bg-white text-[#0B0F0C] shadow-2xs transition-all"
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          {/* Right: Sign in + Start free */}
          <div className="hidden sm:flex items-center gap-2.5">
            <a
              href={`${MAIN_SITE}/login`}
              className="px-4 py-2.5 rounded-full text-[14px] font-medium text-[#0B0F0C]/80 hover:text-[#0B0F0C] hover:bg-[#ECEFE8]/80 transition-colors"
            >
              Sign in
            </a>
            <a href={`${MAIN_SITE}/signup`} className="pill-btn-dark px-6 py-2.5 text-[14px]">
              Start free
            </a>
          </div>

          {/* Mobile Trigger */}
          <div className="flex sm:hidden items-center gap-2">
            <a href={`${MAIN_SITE}/signup`} className="pill-btn-dark px-4 py-2 text-xs">
              Start free
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="w-10 h-10 rounded-full bg-[#ECEFE8] text-[#0B0F0C] flex items-center justify-center hover:bg-[#E2E6DD] transition-colors cursor-pointer"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Slide-Down Pill Menu */}
        {mobileOpen && (
          <div className="mt-3 rounded-[32px] bg-white shadow-[0_24px_64px_-12px_rgba(11,15,12,0.18)] p-5 sm:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {navItems.map((item) =>
                item.external ? (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.label}
                    to={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-3 rounded-full text-base font-semibold text-[#1A7A4A] bg-[#F4F6F1] transition-colors"
                  >
                    {item.label}
                  </Link>
                )
              )}
            </nav>

            <div className="mt-4 pt-4 border-t border-[#0B0F0C]/8 flex flex-col gap-2.5">
              <a
                href={`${MAIN_SITE}/signup`}
                onClick={() => setMobileOpen(false)}
                className="pill-btn-dark w-full py-3.5 text-sm"
              >
                Start free
              </a>
              <a
                href={`${MAIN_SITE}/login`}
                onClick={() => setMobileOpen(false)}
                className="pill-btn-pale w-full py-3 text-sm"
              >
                Sign in
              </a>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export function BlogFooter() {
  const [copied, setCopied] = useState(false);
  const supportEmail = 'support@usekasi.com';
  const waLink = `https://wa.me/2349115761904?text=${encodeURIComponent(
    "Hi Kasi, I'd like to chat with the live demo."
  )}`;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(supportEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${supportEmail}`;
    }
  };

  return (
    <footer className="bg-[#F4F6F1] px-3 sm:px-5 lg:px-7 pt-6 pb-4 sm:pb-6 font-bloop select-none">
      <div className="max-w-[1360px] mx-auto rounded-[36px] sm:rounded-[44px] bg-[#0B0F0C] text-white pt-14 sm:pt-20 pb-10 sm:pb-12 px-6 sm:px-12 lg:px-16 overflow-hidden relative">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 pb-12 sm:pb-16">
          {/* Brand + Email Copy Pill */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <a href={MAIN_SITE} className="inline-flex items-center rounded-full">
              <KasiBrandMark theme="dark" size={34} showBlogBadge={false} />
            </a>

            <p className="mt-5 text-[15px] sm:text-base text-white/75 font-normal max-w-[340px] leading-relaxed">
              The operating system for businesses that sell on WhatsApp, Instagram, Messenger and Telegram.
            </p>

            <div className="mt-7 inline-flex items-center gap-2.5 sm:gap-3.5 rounded-full bg-white/[0.08] pl-3.5 pr-1.5 py-1.5 max-w-full">
              <span className="w-2.5 h-2.5 rounded-full bg-[#DBF361] shrink-0" />
              <a
                href={`mailto:${supportEmail}`}
                className="text-xs sm:text-sm text-white/90 hover:text-white font-normal truncate transition-colors"
              >
                {supportEmail}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#DBF361] text-[#0B0F0C] text-xs font-semibold hover:brightness-105 active:scale-96 transition-all cursor-pointer shrink-0"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {/* Official Social Links (matches usekasi.com GlobalFooter) */}
            <div className="mt-6 flex items-center gap-2.5">
              <a
                href="https://www.instagram.com/kasi.sales.os/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.15] flex items-center justify-center text-white/75 hover:text-white transition-colors"
              >
                <Instagram size={16} />
              </a>
              <a
                href="https://www.tiktok.com/@usekasi.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.15] flex items-center justify-center text-white/75 hover:text-white transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.42a6.34 6.34 0 0 0-.86-.06A6.34 6.34 0 0 0 3 15.7a6.34 6.34 0 0 0 10.82 4.48c1.37-1.37 2.06-3.21 2.06-5.18V8.37a8.27 8.27 0 0 0 4.71 1.48v-3.16z" />
                </svg>
              </a>
              <a
                href="https://x.com/hq_kasi"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter / X"
                className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.15] flex items-center justify-center text-white/75 hover:text-white transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.linkedin.com/company/122863967/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.15] flex items-center justify-center text-white/75 hover:text-white transition-colors"
              >
                <Linkedin size={16} />
              </a>
            </div>
          </div>

          {/* 3 Link Columns: Product / Talk / Legal */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-10 lg:pl-10">
            <div className="flex flex-col gap-3.5 text-[15px]">
              <span className="text-xs font-normal text-white/45 mb-1">Product</span>
              <a href={`${MAIN_SITE}/features`} className="text-white/90 hover:text-[#DBF361] transition-colors">
                Features
              </a>
              <a href={`${MAIN_SITE}/how-it-works`} className="text-white/90 hover:text-[#DBF361] transition-colors">
                How it works
              </a>
              <a href={`${MAIN_SITE}/market`} className="text-white/90 hover:text-[#DBF361] transition-colors">
                Market
              </a>
              <a href={`${MAIN_SITE}/pricing`} className="text-white/90 hover:text-[#DBF361] transition-colors">
                Pricing
              </a>
              <a href={`${MAIN_SITE}/platforms`} className="text-white/90 hover:text-[#DBF361] transition-colors">
                Platforms
              </a>
              <a href={`${MAIN_SITE}/about`} className="text-white/90 hover:text-[#DBF361] transition-colors">
                About
              </a>
              <Link to="/" className="text-[#DBF361] transition-colors">
                Blog
              </Link>
            </div>

            <div className="flex flex-col gap-3.5 text-[15px]">
              <span className="text-xs font-normal text-white/45 mb-1">Talk</span>
              <a href={`${MAIN_SITE}/signup`} className="text-white/90 hover:text-[#DBF361] transition-colors">
                Start free
              </a>
              <a href={`${MAIN_SITE}/try`} className="text-white/90 hover:text-[#DBF361] transition-colors">
                Try live demo
              </a>
              <a href={`${MAIN_SITE}/#demo-video`} className="text-white/90 hover:text-[#DBF361] transition-colors">
                Watch explainer
              </a>
              <a href={`${MAIN_SITE}/contact`} className="text-white/90 hover:text-[#DBF361] transition-colors">
                Contact
              </a>
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white/90 hover:text-[#DBF361] transition-colors"
              >
                WhatsApp us
              </a>
              <a href={`${MAIN_SITE}/login`} className="text-white/90 hover:text-[#DBF361] transition-colors">
                Sign in
              </a>
            </div>

            <div className="flex flex-col gap-3.5 text-[15px]">
              <span className="text-xs font-normal text-white/45 mb-1">Legal</span>
              <a href={`${MAIN_SITE}/terms`} className="text-white/90 hover:text-[#DBF361] transition-colors">
                Terms
              </a>
              <a href={`${MAIN_SITE}/privacy`} className="text-white/90 hover:text-[#DBF361] transition-colors">
                Privacy
              </a>
              <a href={`${MAIN_SITE}/data-deletion`} className="text-white/90 hover:text-[#DBF361] transition-colors">
                Data Deletion
              </a>
            </div>
          </div>
        </div>

        {/* Official Sign-Off */}
        <div className="relative z-10 pt-5 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/45">
          <p className="text-center sm:text-left leading-relaxed">
            Kasi is a product of Endogenous Technologies. Built in Nigeria, for businesses that run on social DMs. © 2026 Endogenous Technologies Ltd.
          </p>
          <span className="font-mono-labels text-[11px] text-white/35 shrink-0">
            RC 9599224 · Abuja, Nigeria
          </span>
        </div>
      </div>
    </footer>
  );
}
