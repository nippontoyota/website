"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLeadStore } from '@/store/useLeadStore';
import SocialIcon from '@/components/SocialIcon';
import { fetchPublicStore, getCachedPublicStore } from '@/lib/publicStoreClient';
import type { SiteContentConfig, SocialLink } from '@/lib/types/admin';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteContent';

const DEFAULT_SOCIALS = [
  { id: 'social-instagram', platform: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/nippon.toyota/' },
  { id: 'social-facebook', platform: 'facebook', label: 'Facebook', url: 'https://www.facebook.com/nipponkerala/' },
  { id: 'social-youtube', platform: 'youtube', label: 'YouTube', url: 'https://www.youtube.com/@NipponToyotaKerala' },
  { id: 'social-whatsapp', platform: 'whatsapp', label: 'WhatsApp Concierge', url: 'https://wa.me/919946101111' },
  { id: 'social-linkedin', platform: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/company/nippon-toyota/' },
];

export default function Footer({
  initialSocials,
  initialFooterContent,
}: {
  initialSocials?: SocialLink[];
  initialFooterContent?: SiteContentConfig['footer'];
}) {
  const { openModal } = useLeadStore();
  const [socials, setSocials] = useState(() => {
    if (initialSocials && initialSocials.length > 0) return initialSocials;
    const cached = getCachedPublicStore()?.socialLinks;
    return cached && cached.length > 0 ? cached : DEFAULT_SOCIALS;
  });
  const [footerCopy, setFooterCopy] = useState<SiteContentConfig['footer']>(
    () =>
      initialFooterContent ??
      getCachedPublicStore()?.siteContent?.footer ??
      DEFAULT_SITE_CONTENT.footer
  );

  useEffect(() => {
    if (initialSocials && initialFooterContent) return;
    fetchPublicStore().then((data) => {
      if (!initialSocials && data?.socialLinks && data.socialLinks.length > 0) {
        setSocials(data.socialLinks);
      }
      if (!initialFooterContent && data?.siteContent?.footer) {
        setFooterCopy(data.siteContent.footer);
      }
    });
  }, [initialSocials, initialFooterContent]);

  return (
    <footer className="bg-[#fafafa] text-[#1d1d1f] border-t border-zinc-200/70 relative z-20">
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Brand, HQ Contact & Socials */}
          <div className="lg:col-span-5 space-y-3">
            <h4 className="font-display text-lg font-semibold tracking-tight text-[#1d1d1f]">
              {footerCopy.companyTitle}
            </h4>

            <p className="text-[13px] text-zinc-600 leading-relaxed max-w-md">
              <span className="font-medium text-[#1d1d1f]">{footerCopy.legalName}</span>
              {' · '}
              {footerCopy.addressLine1} {footerCopy.addressLine2}
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-[#1d1d1f]">
              <a
                href={`mailto:${footerCopy.email}`}
                className="hover:text-[#e30a1e] transition-colors"
              >
                {footerCopy.email}
              </a>
              <span className="text-zinc-300" aria-hidden="true">·</span>
              <a
                href={`tel:${footerCopy.phone1.replace(/[^+\d]/g, '')}`}
                className="hover:text-[#e30a1e] transition-colors tabular-nums"
              >
                {footerCopy.phone1}
              </a>
              <span className="text-zinc-300" aria-hidden="true">·</span>
              <a
                href={`tel:${footerCopy.phone2.replace(/[^+\d]/g, '')}`}
                className="hover:text-[#e30a1e] transition-colors tabular-nums"
              >
                {footerCopy.phone2}
              </a>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3.5">
              {socials.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center text-zinc-700 hover:text-[#1d1d1f] transition-colors"
                  title={s.label}
                  aria-label={s.label}
                >
                  <SocialIcon platform={s.platform} size={20} />
                </a>
              ))}
            </div>
          </div>

          {/* 3 Clean Non-Redundant Navigation Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            <div>
              <h4 className="text-xs font-semibold mb-3 text-[#1d1d1f]">Explore</h4>
              <ul className="space-y-2.5 text-[13px] text-zinc-600">
                <li><Link href="/#vehicles" className="hover:text-[#e30a1e] transition-colors">Model Lineup</Link></li>
                <li><Link href="/used-cars" className="hover:text-[#e30a1e] transition-colors">Certified Used</Link></li>
                <li><Link href="/contact" className="hover:text-[#e30a1e] transition-colors">Showrooms</Link></li>
                <li><Link href="/about" className="hover:text-[#e30a1e] transition-colors">About Us</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold mb-3 text-[#1d1d1f]">Services</h4>
              <ul className="space-y-2.5 text-[13px] text-zinc-600">
                <li><Link href="/service" className="hover:text-[#e30a1e] transition-colors">Toyota Q Service</Link></li>
                <li><Link href="/service/full-menu" className="hover:text-[#e30a1e] transition-colors">Service Menu</Link></li>
                <li><Link href="/t-care" className="hover:text-[#e30a1e] transition-colors">T-Care Solutions</Link></li>
                <li><Link href="/i-connect" className="hover:text-[#e30a1e] transition-colors">Toyota i-Connect</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold mb-3 text-[#1d1d1f]">Online</h4>
              <ul className="space-y-2.5 text-[13px] text-zinc-600">
                <li>
                  <button type="button" onClick={() => openModal('', 'TEST_DRIVE')} className="hover:text-[#e30a1e] transition-colors cursor-pointer">
                    Book Test Drive
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => openModal('', 'PRICE_LIST')} className="hover:text-[#e30a1e] transition-colors cursor-pointer">
                    On-Road Price Sheet
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => openModal('', 'EXCHANGE')} className="hover:text-[#e30a1e] transition-colors cursor-pointer">
                    Trade-In Valuation
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => openModal('', 'BROCHURE')} className="hover:text-[#e30a1e] transition-colors cursor-pointer">
                    Download Brochure
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Slim Bottom Bar */}
      <div className="border-t border-zinc-200/70 py-4 bg-white">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-zinc-600">
          <span>{footerCopy.bottomBarText}</span>
          <span className="text-[#1d1d1f] font-semibold tracking-tight text-sm">TOYOTA</span>
        </div>
      </div>
    </footer>
  );
}
