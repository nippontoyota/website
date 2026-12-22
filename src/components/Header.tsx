"use client";

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, Menu, X, Car, Receipt } from 'lucide-react';
import { useLeadStore } from '@/store/useLeadStore';
import { fetchPublicStore, getCachedPublicStore } from '@/lib/publicStoreClient';

interface HeaderAnnouncement {
  enabled: boolean;
  text: string;
  badge?: string;
  link?: string;
}

interface HeaderProps {
  className?: string;
  initialAnnouncement?: HeaderAnnouncement | null;
}

const SERVICE_MENU_ITEMS = [
  { label: 'Toyota Q Service', desc: 'Express & periodic maintenance', href: '/service' },
  { label: 'Full Service Menu', desc: 'Transparent service tariff & items', href: '/service/full-menu' },
  { label: 'T-Care Solutions', desc: 'Extended warranty & roadside care', href: '/t-care' },
  { label: 'Toyota i-Connect', desc: 'Connected car & remote features', href: '/i-connect' },
];

export default function Header({ className = "", initialAnnouncement }: HeaderProps) {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [announcement, setAnnouncement] = useState<HeaderAnnouncement | null>(
    () => initialAnnouncement ?? getCachedPublicStore()?.campaigns?.announcementBar ?? null
  );
  const { openModal } = useLeadStore();

  useEffect(() => {
    if (initialAnnouncement !== undefined) return;
    fetchPublicStore().then((data) => {
      if (data?.campaigns?.announcementBar) {
        setAnnouncement(data.campaigns.announcementBar);
      }
    });
  }, [initialAnnouncement]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isNavActive = (path: string) => {
    if (path === '/#vehicles') return pathname === '/' || pathname.startsWith('/vehicles');
    if (path === '/service') {
      return ['/service', '/service/full-menu', '/t-care', '/i-connect'].includes(pathname);
    }
    return pathname === path;
  };

  const navLinkClass = (path: string) => {
    const active = isNavActive(path);
    return `inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-[13.5px] font-semibold transition-colors ${
      active
        ? 'bg-[#f4f4f6] text-[#111827]'
        : 'text-zinc-800 hover:bg-[#f4f4f6]/80 hover:text-[#111827]'
    }`;
  };

  return (
    <header
      className={`sticky top-0 w-full z-50 transition-all duration-200 ${
        isScrolled
          ? 'bg-white/98 backdrop-blur-xl border-b border-zinc-200/90 shadow-[0_6px_24px_rgba(15,23,42,0.06)] py-2.5'
          : 'bg-white/95 backdrop-blur-xl border-b border-zinc-200/70 py-3'
      } ${className}`}
    >
      {announcement?.enabled && (
        <div className="w-full bg-[#e30a1e] text-white py-1.5 px-4 mb-2 text-center text-xs font-medium flex items-center justify-center gap-2">
          {announcement.badge && (
            <span className="px-2 py-0.5 rounded-md bg-white/20 font-semibold text-[10px] tracking-wide">
              {announcement.badge}
            </span>
          )}
          <span>{announcement.text}</span>
          {announcement.link && (
            <Link href={announcement.link} className="underline underline-offset-2 font-semibold ml-1 hover:text-white/85">
              Details →
            </Link>
          )}
        </div>
      )}

      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center w-full gap-4">
        {/* Left: Crisp Brand Lockup */}
        <Link href="/" className="group flex items-center gap-2.5 shrink-0">
          <Image
            src="/nippon-toyota.png"
            alt="Toyota Logo"
            width={180}
            height={36}
            className="object-contain h-7 w-auto"
            style={{ width: "auto" }}
            priority
          />
          <span className="font-display font-bold text-[16px] sm:text-[17px] tracking-tight text-[#111827]">
            Nippon Toyota
          </span>
        </Link>

        {/* Center: Clean High-Visibility Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          <Link href="/#vehicles" className={navLinkClass('/#vehicles')}>
            Lineup
          </Link>

          {/* Services Dropdown */}
          <div className="relative group/service">
            <Link href="/service" className={navLinkClass('/service')}>
              <span>Services</span>
              <ChevronDown
                size={14}
                strokeWidth={2}
                className="text-zinc-600 group-hover/service:text-[#e30a1e] transition-transform duration-200 group-hover/service:-rotate-180"
              />
            </Link>

            <div className="absolute top-full left-0 pt-2 opacity-0 pointer-events-none group-hover/service:opacity-100 group-hover/service:pointer-events-auto transition-all duration-150 z-50 translate-y-1 group-hover/service:translate-y-0">
              <div className="bg-white shadow-[0_18px_42px_rgba(15,23,42,0.12)] ring-1 ring-black/[0.07] rounded-2xl p-2 w-[260px] flex flex-col gap-0.5">
                {SERVICE_MENU_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="w-full px-3.5 py-2.5 rounded-xl hover:bg-[#f4f4f6] transition-colors flex flex-col"
                  >
                    <span className="text-[13px] font-semibold text-[#111827]">
                      {item.label}
                    </span>
                    <span className="text-[11px] font-medium text-zinc-600">
                      {item.desc}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <Link href="/used-cars" className={navLinkClass('/used-cars')}>
            Used Cars
          </Link>
          <Link href="/about" className={navLinkClass('/about')}>
            About
          </Link>
          <Link href="/contact" className={navLinkClass('/contact')}>
            Contact
          </Link>
        </nav>

        {/* Right: Quick Utility + Primary CTA */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => openModal('', 'PRICE_LIST')}
            className="hidden xl:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#f4f4f6] hover:bg-[#e8e8ec] text-zinc-900 text-[13px] font-semibold transition-colors cursor-pointer"
          >
            <Receipt size={14} strokeWidth={2} className="text-zinc-700" />
            <span>Price Sheet</span>
          </button>

          <button
            type="button"
            onClick={() => openModal('', 'TEST_DRIVE')}
            className="hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#e30a1e] hover:bg-[#c80819] text-white text-[13px] font-semibold transition-colors shadow-[0_6px_16px_-4px_rgba(227,10,30,0.38)] cursor-pointer"
          >
            <Car size={14} strokeWidth={2} />
            <span>Test Drive</span>
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl bg-[#f4f4f6] text-zinc-900 hover:bg-[#e8e8ec] transition-colors relative z-[60] cursor-pointer"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={22} strokeWidth={2} /> : <Menu size={22} strokeWidth={2} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="fixed inset-0 z-50 bg-white h-[100dvh] w-full flex flex-col pt-20 pb-8 px-6 overflow-y-auto border-l border-zinc-200 text-[#111827]"
          >
            <nav className="flex flex-col space-y-1.5">
              <Link
                href="/#vehicles"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between px-3.5 py-3 rounded-xl text-base font-semibold text-[#111827] hover:bg-[#f4f4f6]"
              >
                <span>Toyota Lineup</span>
                <ChevronRight size={16} className="text-zinc-600" />
              </Link>
              <Link
                href="/used-cars"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between px-3.5 py-3 rounded-xl text-base font-semibold text-[#111827] hover:bg-[#f4f4f6]"
              >
                <span>Certified Used Cars</span>
                <ChevronRight size={16} className="text-zinc-600" />
              </Link>
              <Link
                href="/about"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between px-3.5 py-3 rounded-xl text-base font-semibold text-[#111827] hover:bg-[#f4f4f6]"
              >
                <span>About Us</span>
                <ChevronRight size={16} className="text-zinc-600" />
              </Link>
              <Link
                href="/contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between px-3.5 py-3 rounded-xl text-base font-semibold text-[#111827] hover:bg-[#f4f4f6]"
              >
                <span>Contact &amp; Showrooms</span>
                <ChevronRight size={16} className="text-zinc-600" />
              </Link>

              <div className="pt-4 mt-3 border-t border-zinc-100">
                <span className="px-3.5 text-zinc-600 text-xs font-semibold block mb-2">
                  Ownership &amp; Services
                </span>
                <div className="flex flex-col space-y-1">
                  {SERVICE_MENU_ITEMS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="px-3.5 py-2.5 rounded-xl text-sm font-medium text-zinc-800 hover:bg-[#f4f4f6] flex items-center justify-between"
                    >
                      <span>{item.label}</span>
                      <ChevronRight size={14} className="text-zinc-500" />
                    </Link>
                  ))}
                </div>
              </div>
            </nav>

            <div className="mt-auto pt-6 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openModal('', 'PRICE_LIST');
                }}
                className="w-full flex justify-center items-center gap-2 py-3 rounded-xl bg-[#f4f4f6] hover:bg-[#eaecef] text-[#111827] font-semibold text-sm transition-colors cursor-pointer"
              >
                <Receipt size={16} />
                <span>On-Road Price Sheet</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openModal('', 'TEST_DRIVE');
                }}
                className="w-full flex justify-center items-center gap-2 py-3.5 rounded-xl bg-[#e30a1e] hover:bg-[#c80819] text-white font-semibold text-sm transition-colors shadow-lg cursor-pointer"
              >
                <Car size={16} />
                <span>Book Test Drive</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
