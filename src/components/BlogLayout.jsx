import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  CaretDown,
  List,
  X,
  InstagramLogo,
  XLogo,
  LinkedinLogo,
  Copy,
  Check,
} from '@phosphor-icons/react';
import { PlushSpotAvatar } from './PlushSpotAvatar';

const MAIN_SITE = 'https://usekasi.com';

const FEATURE_LINKS = [
  { title: 'All Features', desc: 'Complete Kasi overview', href: `${MAIN_SITE}/features`, isOverview: true },
  { title: 'Sales Engine', desc: 'Negotiate & close inside DMs', href: `${MAIN_SITE}/features/sales-engine` },
  { title: 'Fulfilment Center', desc: 'Paid orders queued for packing', href: `${MAIN_SITE}/features/fulfilment` },
  { title: 'Delivery & Pricing', desc: 'Road distance fee before checkout', href: `${MAIN_SITE}/features/delivery` },
  { title: 'Payments & Checkout', desc: 'Instant Paystack verification', href: `${MAIN_SITE}/features/payments` },
  { title: 'Chats & Control', desc: 'Live inbox & one-line instructions', href: `${MAIN_SITE}/features/chats` },
  { title: 'Customers & CRM', desc: 'Automatic buyer directory', href: `${MAIN_SITE}/features/customers` },
  { title: 'Analytics & Bookings', desc: 'Takings & deposit schedules', href: `${MAIN_SITE}/features/analytics` },
  { title: 'Platforms', desc: 'WhatsApp, Instagram, Telegram', href: `${MAIN_SITE}/platforms` },
];

const COMPANY_LINKS = [
  { title: 'About Endogenous', desc: 'Our thesis & founders', href: `${MAIN_SITE}/about`, internal: false },
  { title: 'Try Live Demo', desc: 'Test Kasi as a buyer', href: `${MAIN_SITE}/try`, internal: false },
  { title: 'Blog', desc: 'Playbooks & seller stories', href: '/', internal: true },
  { title: 'Contact', desc: 'Talk directly with our team', href: `${MAIN_SITE}/contact`, internal: false },
];

/**
 * 1:1 port of frontend/src/components/common/KasiLogo.jsx
 */
export function KasiLogo({ variant = 'full', theme = 'light', className = '', size = 32 }) {
  const isDark = theme === 'dark';
  const src = size <= 48 ? '/kasi-64.webp' : '/kasi-128.webp';

  if (variant === 'mark') {
    return (
      <div className={`inline-flex items-center justify-center shrink-0 ${className}`}>
        <img
          src={src}
          alt="Kasi logo"
          width={size}
          height={size}
          className="select-none object-contain"
          style={{ width: `${size}px`, height: `${size}px` }}
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <img
        src={src}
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
    </div>
  );
}

/**
 * 1:1 port of frontend/src/modules/Landing/components/home/NewNav.jsx
 */
export function BlogNav() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuState, setMobileMenuState] = useState({ open: false, path: '' });
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileFeaturesExpanded, setMobileFeaturesExpanded] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const location = useLocation();
  const navContainerRef = useRef(null);
  const hoverOpenedAtRef = useRef({ features: 0, company: 0 });

  const featuresOpen = openDropdown?.key === 'features' && openDropdown?.path === location.pathname;
  const companyOpen = openDropdown?.key === 'company' && openDropdown?.path === location.pathname;
  const mobileMenuOpen = mobileMenuState.open && mobileMenuState.path === location.pathname;

  const setCompanyOpen = (val) => {
    setOpenDropdown((prev) => {
      const wasOpen = prev?.key === 'company' && prev?.path === location.pathname;
      const next = typeof val === 'function' ? val(wasOpen) : val;
      return next ? { key: 'company', path: location.pathname } : wasOpen ? null : prev;
    });
  };

  const setMobileMenuOpen = (val) => {
    setMobileMenuState((prev) => {
      const wasOpen = prev.open && prev.path === location.pathname;
      const next = typeof val === 'function' ? val(wasOpen) : val;
      return { open: next, path: location.pathname };
    });
  };

  useEffect(() => {
    const handlePointerDown = (e) => {
      if (navContainerRef.current && !navContainerRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  const handleDropdownMouseEnter = (key) => {
    hoverOpenedAtRef.current[key] = Date.now();
    setOpenDropdown({ key, path: location.pathname });
  };

  const handleDropdownMouseLeave = (key) => {
    hoverOpenedAtRef.current[key] = 0;
    setOpenDropdown((prev) => (prev?.key === key ? null : prev));
  };

  const handleDropdownClick = (key) => {
    const isOpen = openDropdown?.key === key && openDropdown?.path === location.pathname;
    if (isOpen && Date.now() - hoverOpenedAtRef.current[key] < 500) {
      return;
    }
    hoverOpenedAtRef.current[key] = 0;
    setOpenDropdown(isOpen ? null : { key, path: location.pathname });
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 18);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuState({ open: false, path: location.pathname });
        setOpenDropdown(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [location.pathname]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'py-2.5 sm:py-3 bg-[#F4F6F1]/82 backdrop-blur-xl' : 'py-4 sm:py-5 bg-transparent'
      }`}
    >
      <div ref={navContainerRef} className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Official Kasi Logo (identical to usekasi.com) */}
          <a
            href={MAIN_SITE}
            className="inline-flex items-center rounded-full py-1 px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
          >
            <KasiLogo variant="full" size={32} />
          </a>

          {/* Center: Floating Soft Pill Nav (exact 5 items matching usekasi.com) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-1 bg-[#ECEFE8]/92 backdrop-blur-md px-2.5 py-1.5 rounded-full shadow-[0_2px_14px_rgba(11,15,12,0.04)]"
          >
            {/* Features Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => handleDropdownMouseEnter('features')}
              onMouseLeave={() => handleDropdownMouseLeave('features')}
            >
              <button
                type="button"
                onClick={() => handleDropdownClick('features')}
                aria-expanded={featuresOpen}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-[14px] font-medium text-[#0B0F0C]/80 hover:text-[#0B0F0C] hover:bg-white/75 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
              >
                <span>Features</span>
                <CaretDown
                  size={13}
                  weight="bold"
                  className={`transition-transform duration-200 ${featuresOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence>
                {featuresOpen && (
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="absolute top-full left-0 pt-3 w-[480px]"
                  >
                    <div className="bg-white rounded-[28px] shadow-[0_24px_60px_-12px_rgba(11,15,12,0.14)] p-3.5 grid grid-cols-2 gap-1">
                      {FEATURE_LINKS.map((item) => (
                        <a
                          key={item.href}
                          href={item.href}
                          className={`p-3 rounded-[18px] hover:bg-[#F4F6F1] transition-colors block group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A] ${
                            item.isOverview ? 'col-span-2 bg-[#F4F6F1]/70' : ''
                          }`}
                        >
                          <div className="text-[13px] font-semibold text-[#0B0F0C] group-hover:text-[#1A7A4A] transition-colors flex items-center justify-between">
                            <span>{item.title}</span>
                            {item.isOverview && (
                              <span className="font-mono-labels text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#DBF361] text-[#0B0F0C]">
                                Overview
                              </span>
                            )}
                          </div>
                          <div className="text-[11.5px] text-[#4E5851] line-clamp-1 mt-0.5">{item.desc}</div>
                        </a>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <a
              href={`${MAIN_SITE}/how-it-works`}
              className="px-4 py-2 rounded-full text-[14px] font-medium text-[#0B0F0C]/80 hover:text-[#0B0F0C] hover:bg-white/75 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
            >
              How it works
            </a>

            <a
              href={`${MAIN_SITE}/market`}
              className="px-4 py-2 rounded-full text-[14px] font-medium text-[#0B0F0C]/80 hover:text-[#0B0F0C] hover:bg-white/75 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
            >
              Market
            </a>

            <a
              href={`${MAIN_SITE}/pricing`}
              className="px-4 py-2 rounded-full text-[14px] font-medium text-[#0B0F0C]/80 hover:text-[#0B0F0C] hover:bg-white/75 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
            >
              Pricing
            </a>

            {/* Company / About Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => handleDropdownMouseEnter('company')}
              onMouseLeave={() => handleDropdownMouseLeave('company')}
            >
              <button
                type="button"
                onClick={() => handleDropdownClick('company')}
                aria-expanded={companyOpen}
                className="flex items-center gap-1.5 px-4 py-2 rounded-full text-[14px] font-medium text-[#0B0F0C]/80 hover:text-[#0B0F0C] hover:bg-white/75 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
              >
                <span>About</span>
                <CaretDown
                  size={13}
                  weight="bold"
                  className={`transition-transform duration-200 ${companyOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence>
                {companyOpen && (
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="absolute top-full right-0 pt-3 w-[260px]"
                  >
                    <div className="bg-white rounded-[26px] shadow-[0_24px_60px_-12px_rgba(11,15,12,0.14)] p-2.5 flex flex-col gap-0.5">
                      {COMPANY_LINKS.map((item) =>
                        item.internal ? (
                          <Link
                            key={item.title}
                            to={item.href}
                            onClick={() => setCompanyOpen(false)}
                            className="p-3 rounded-[18px] bg-[#F4F6F1]/70 hover:bg-[#F4F6F1] transition-colors block group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
                          >
                            <div className="text-[13px] font-semibold text-[#1A7A4A] transition-colors">
                              {item.title}
                            </div>
                            <div className="text-[11.5px] text-[#4E5851] mt-0.5">{item.desc}</div>
                          </Link>
                        ) : (
                          <a
                            key={item.title}
                            href={item.href}
                            className="p-3 rounded-[18px] hover:bg-[#F4F6F1] transition-colors block group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
                          >
                            <div className="text-[13px] font-semibold text-[#0B0F0C] group-hover:text-[#1A7A4A] transition-colors">
                              {item.title}
                            </div>
                            <div className="text-[11.5px] text-[#4E5851] mt-0.5">{item.desc}</div>
                          </a>
                        )
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right: Sign In + Dark Pill CTA */}
          <div className="hidden sm:flex items-center gap-2.5">
            <a
              href={`${MAIN_SITE}/login`}
              className="px-4 py-2.5 rounded-full text-[14px] font-medium text-[#0B0F0C]/80 hover:text-[#0B0F0C] hover:bg-[#ECEFE8]/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
            >
              Sign in
            </a>
            <a
              href={`${MAIN_SITE}/signup`}
              className="pill-btn-dark px-6 py-2.5 text-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A] focus-visible:ring-offset-2"
            >
              Start free
            </a>
          </div>

          {/* Mobile Trigger Pill */}
          <div className="flex sm:hidden items-center gap-2">
            <a href={`${MAIN_SITE}/signup`} className="pill-btn-dark px-4 py-2 text-xs">
              Start free
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
              className="w-10 h-10 rounded-full bg-[#ECEFE8] text-[#0B0F0C] flex items-center justify-center hover:bg-[#E2E6DD] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A7A4A]"
            >
              {mobileMenuOpen ? <X size={19} weight="bold" /> : <List size={19} weight="bold" />}
            </button>
          </div>
        </div>

        {/* Clean Slide-Down Pill Menu on Mobile / Tablet */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 rounded-[32px] bg-white shadow-[0_24px_64px_-12px_rgba(11,15,12,0.18)] p-5 sm:hidden max-h-[82dvh] overflow-y-auto"
            >
              <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation">
                <a
                  href={`${MAIN_SITE}/how-it-works`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors"
                >
                  How it works
                </a>

                <div>
                  <button
                    type="button"
                    onClick={() => setMobileFeaturesExpanded((v) => !v)}
                    className="w-full px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors flex items-center justify-between cursor-pointer"
                  >
                    <span>Features</span>
                    <CaretDown
                      size={16}
                      weight="bold"
                      className={`transition-transform ${mobileFeaturesExpanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                  <AnimatePresence>
                    {mobileFeaturesExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden pl-3 pr-1 py-1 flex flex-col gap-1"
                      >
                        {FEATURE_LINKS.map((f) => (
                          <a
                            key={f.href}
                            href={f.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="px-4 py-2 rounded-full text-sm text-[#4E5851] hover:text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors"
                          >
                            {f.title}
                          </a>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <a
                  href={`${MAIN_SITE}/market`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors"
                >
                  Market
                </a>

                <a
                  href={`${MAIN_SITE}/pricing`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors"
                >
                  Pricing
                </a>

                <a
                  href={`${MAIN_SITE}/about`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors"
                >
                  About Endogenous
                </a>

                <a
                  href={`${MAIN_SITE}/try`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors"
                >
                  Try Live Demo
                </a>

                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-full text-base font-medium text-[#1A7A4A] bg-[#F4F6F1] transition-colors"
                >
                  Blog
                </Link>

                <a
                  href={`${MAIN_SITE}/contact`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 rounded-full text-base font-medium text-[#0B0F0C] hover:bg-[#F4F6F1] transition-colors"
                >
                  Contact
                </a>
              </nav>

              <div className="mt-4 pt-4 border-t border-[#0B0F0C]/8 flex flex-col gap-2.5">
                <a
                  href={`${MAIN_SITE}/signup`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="pill-btn-dark w-full py-3.5 text-sm"
                >
                  Start free
                </a>
                <a
                  href={`${MAIN_SITE}/login`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="pill-btn-pale w-full py-3 text-sm"
                >
                  Sign in
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

/**
 * 1:1 port of frontend/src/components/common/GlobalFooter.jsx
 */
export function BlogFooter() {
  const [copied, setCopied] = useState(false);

  const waNumber = import.meta.env.VITE_DEMO_WHATSAPP || '2349115761904';
  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(
    "Hi Kasi, I'd like to chat with the live demo."
  )}`;

  const supportEmail = 'support@usekasi.com';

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
        {/* Top Row: Left Brand + Email Copy Pill | Right 3 Columns (Product / Talk / Legal) */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 pb-12 sm:pb-16">
          {/* Brand + Email Copy Pill */}
          <div className="lg:col-span-5 flex flex-col items-start">
            <a
              href={MAIN_SITE}
              className="inline-flex items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DBF361]"
            >
              <KasiLogo variant="full" theme="dark" size={34} />
            </a>

            <p className="mt-5 text-[15px] sm:text-base text-white/75 font-normal max-w-[340px] leading-relaxed">
              The operating system for businesses that sell on WhatsApp, Instagram, Messenger and Telegram.
            </p>

            {/* Bloop-style Email + Lime Copy Pill with Plush Support Avatar */}
            <div className="mt-7 inline-flex items-center gap-2.5 sm:gap-3.5 rounded-full bg-white/[0.08] pl-2 pr-1.5 py-1.5 max-w-full">
              <PlushSpotAvatar
                preset="footer"
                size={32}
                theme="dark"
                label="Kasi support avatar"
              />
              <a
                href={`mailto:${supportEmail}`}
                className="text-xs sm:text-sm text-white/90 hover:text-white font-normal truncate transition-colors"
              >
                {supportEmail}
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#DBF361] text-[#0B0F0C] text-xs font-semibold hover:brightness-105 active:scale-96 transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {copied ? <Check size={13} weight="bold" /> : <Copy size={13} weight="bold" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {/* Official Social Links */}
            <div className="mt-6 flex items-center gap-2.5">
              <a
                href="https://www.instagram.com/kasi.sales.os/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.15] flex items-center justify-center text-white/75 hover:text-white transition-colors"
              >
                <InstagramLogo size={17} weight="regular" />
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
                <XLogo size={15} weight="regular" />
              </a>
              <a
                href="https://www.linkedin.com/company/122863967/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.15] flex items-center justify-center text-white/75 hover:text-white transition-colors"
              >
                <LinkedinLogo size={17} weight="regular" />
              </a>
            </div>
          </div>

          {/* 3 Link Columns: Product / Talk / Legal */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-10 lg:pl-10">
            {/* Column 1: Product */}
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
              <Link to="/" className="text-white/90 hover:text-[#DBF361] transition-colors">
                Blog
              </Link>
            </div>

            {/* Column 2: Talk */}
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

            {/* Column 3: Legal */}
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
