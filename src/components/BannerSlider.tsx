"use client";

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { useLeadStore, LeadIntent } from '@/store/useLeadStore';
import { fetchPublicStore, getCachedPublicStore } from '@/lib/publicStoreClient';
import type { HeroActionCard, SiteContentConfig } from '@/lib/types/admin';
import { DEFAULT_SITE_CONTENT } from '@/lib/defaultSiteContent';

interface QuickAction {
  id: string;
  tag: string;
  title: string;
  description: string;
  cta: string;
  intent: LeadIntent;
}

const DEFAULT_ACTIONS: QuickAction[] = [
  {
    id: 'exchange',
    tag: 'Toyota U-Trust',
    title: 'Exchange & Upgrade',
    description: 'Doorstep valuation and direct Kerala MVD Form 29/30 transfer.',
    cta: 'Request valuation',
    intent: 'EXCHANGE',
  },
  {
    id: 'test-drive',
    tag: 'Demo Fleet',
    title: 'Book a Test Drive',
    description: 'Home or showroom drives across Kerala with a product specialist.',
    cta: 'Schedule drive',
    intent: 'TEST_DRIVE',
  },
  {
    id: 'price-list',
    tag: 'Kerala RTO',
    title: 'On-Road Price & EMI',
    description: 'District-wise MVD tax slabs, insurance, and Toyota Financial plans.',
    cta: 'Get price sheet',
    intent: 'PRICE_LIST',
  },
  {
    id: 'brochure',
    tag: '2026 Lineup',
    title: 'Brochures & Specs',
    description: 'Official vehicle catalogs, variant breakdowns, and feature sheets.',
    cta: 'Download brochure',
    intent: 'BROCHURE',
  },
];

function ActionIcon({ intent, className = 'w-[18px] h-[18px]' }: { intent: LeadIntent; className?: string }) {
  switch (intent) {
    case 'EXCHANGE':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M7 16V4m0 0L3.5 7.5M7 4l3.5 3.5" />
          <path d="M17 8v12m0 0l3.5-3.5M17 20l-3.5-3.5" />
        </svg>
      );
    case 'TEST_DRIVE':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="2.25" />
          <path d="M12 3v2" />
          <path d="M3.6 10.2h6.3" />
          <path d="M14.1 10.2h6.3" />
          <path d="M12 14.25V21" />
        </svg>
      );
    case 'PRICE_LIST':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M6 3h9l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
          <path d="M9 9h6" />
          <path d="M9 12.5h5" />
          <path d="M10 9c1.8 0 2.8.8 2.8 2.2S11.8 13.5 10 13.5l3.5 4.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H12v16H5.5A1.5 1.5 0 0 1 4 18.5v-13z" />
          <path d="M12 4h6.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H12V4z" />
          <path d="M7 9h2.5" />
          <path d="M7 13h2.5" />
          <path d="M14.5 9H17" />
        </svg>
      );
  }
}

function mapHeroCards(cards: HeroActionCard[]): QuickAction[] {
  return cards.map((c) => ({
    id: c.id,
    tag: c.tag,
    title: c.title,
    description: c.description,
    cta: c.cta,
    intent: c.intent,
  }));
}

export default function BannerSlider({
  initialHeroCards,
  initialHeroContent,
}: {
  initialHeroCards?: HeroActionCard[];
  initialHeroContent?: SiteContentConfig['hero'];
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [actionCards, setActionCards] = useState<QuickAction[]>(() => {
    if (initialHeroCards && initialHeroCards.length > 0) {
      return mapHeroCards(initialHeroCards);
    }
    const cached = getCachedPublicStore()?.heroCards;
    if (cached && cached.length > 0) {
      return mapHeroCards(cached);
    }
    return DEFAULT_ACTIONS;
  });
  const [heroCopy, setHeroCopy] = useState<SiteContentConfig['hero']>(
    () => initialHeroContent ?? getCachedPublicStore()?.siteContent?.hero ?? DEFAULT_SITE_CONTENT.hero
  );
  const { openModal } = useLeadStore();

  useEffect(() => {
    if (initialHeroCards && initialHeroCards.length > 0 && initialHeroContent) return;
    fetchPublicStore().then((data) => {
      if (data && Array.isArray(data.heroCards) && data.heroCards.length > 0) {
        setActionCards(mapHeroCards(data.heroCards));
      }
      if (data?.siteContent?.hero) {
        setHeroCopy(data.siteContent.hero);
      }
    });
  }, [initialHeroCards, initialHeroContent]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.play().catch((e) => console.log('Autoplay blocked:', e));
    }
  }, []);

  return (
    <section className="bg-white pt-3 pb-4 sm:pt-4 sm:pb-6">
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 space-y-3.5">
        {/* Clean Rounded Editorial Hero Video Canvas */}
        <div className="relative w-full min-h-[380px] sm:min-h-[430px] lg:min-h-[460px] rounded-2xl sm:rounded-3xl overflow-hidden bg-zinc-900 flex flex-col justify-end shadow-[0_18px_48px_-18px_rgba(15,23,42,0.18)]">
          <video
            key={heroCopy.videoUrl}
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster={heroCopy.posterUrl || '/hero-poster.jpg'}
            className="absolute inset-0 w-full h-full object-cover opacity-95 scale-[1.01] pointer-events-none"
          >
            <source src={heroCopy.videoUrl || '/toyota-video.mp4'} type="video/mp4" />
          </video>

          {/* Subtle Bottom Scrim for Crisp Typography */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 p-5 sm:p-8 lg:p-10 max-w-2xl"
          >
            <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-white leading-[1.06]">
              {heroCopy.headline}
            </h1>
            <p className="text-sm sm:text-base text-white/85 mt-2.5 leading-relaxed max-w-lg">
              {heroCopy.subheadline}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href="#vehicles"
                className="inline-flex items-center gap-2 rounded-xl bg-white hover:bg-zinc-100 text-[#1d1d1f] px-6 py-3 text-sm font-medium shadow-sm transition-colors"
              >
                <span>{heroCopy.primaryCtaLabel}</span>
                <ArrowRight size={15} strokeWidth={1.75} />
              </a>
              <button
                type="button"
                onClick={() => openModal('', 'TEST_DRIVE')}
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white px-5 py-3 text-sm font-medium ring-1 ring-white/25 transition-colors cursor-pointer"
              >
                <span>{heroCopy.secondaryCtaLabel}</span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* Mobile (< md): Clean Unified List */}
        <div className="md:hidden rounded-2xl bg-[#fafafa] border border-zinc-200/80 overflow-hidden divide-y divide-zinc-200/80">
          {actionCards.map((action) => (
            <button
              key={action.id}
              type="button"
              onClick={() => openModal('', action.intent)}
              className="group w-full flex items-center gap-3.5 px-4 py-3.5 text-left active:bg-white transition-colors cursor-pointer"
            >
              <ActionIcon intent={action.intent} className="w-[18px] h-[18px] text-zinc-700 shrink-0" />
              <div className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold text-[#18181b] leading-snug">
                  {action.title}
                </span>
                <span className="block text-xs text-zinc-600 mt-0.5 truncate">
                  {action.cta}
                </span>
              </div>
              <ChevronRight
                size={16}
                strokeWidth={1.75}
                className="text-zinc-400 group-active:text-[#18181b] shrink-0"
              />
            </button>
          ))}
        </div>

        {/* Desktop (md+): Unified Architectural 4-Column Utility Strip */}
        <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 rounded-2xl border border-zinc-200/85 bg-[#fafafa] overflow-hidden divide-y md:divide-y-0 md:divide-x divide-zinc-200/80">
          {actionCards.map((action) => {
            const isTestDrive = action.intent === 'TEST_DRIVE';

            return (
              <button
                key={action.id}
                type="button"
                onClick={() => openModal('', action.intent)}
                className="group flex flex-col justify-between p-4 lg:p-5 text-left hover:bg-white transition-colors duration-200 cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2 text-zinc-500 mb-2">
                    <ActionIcon
                      intent={action.intent}
                      className={`w-[17px] h-[17px] shrink-0 ${
                        isTestDrive ? 'text-[#e30a1e]' : 'text-zinc-700'
                      }`}
                    />
                    <span className="text-[11px] font-medium tracking-wide text-zinc-500">
                      {action.tag}
                    </span>
                  </div>

                  <h3 className="font-display text-[15px] sm:text-[16px] font-semibold text-[#18181b] tracking-[-0.015em]">
                    {action.title}
                  </h3>
                  <p className="mt-1 text-[13px] text-zinc-600 leading-snug line-clamp-2">
                    {action.description}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-1.5 text-[13px] font-medium">
                  <span
                    className={
                      isTestDrive
                        ? 'text-[#e30a1e]'
                        : 'text-[#18181b] group-hover:text-[#e30a1e] transition-colors'
                    }
                  >
                    {action.cta}
                  </span>
                  <ArrowRight
                    size={13}
                    strokeWidth={1.75}
                    className={`group-hover:translate-x-0.5 transition-all shrink-0 ${
                      isTestDrive
                        ? 'text-[#e30a1e]'
                        : 'text-zinc-400 group-hover:text-[#e30a1e]'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
