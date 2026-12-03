"use client";

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import { useLeadStore, LeadIntent } from '@/store/useLeadStore';
import { SpotlightCard } from '@/components/ui/spotlight-card';
import {
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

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
    description: '203-point doorstep valuation and guaranteed Kerala MVD Form 29/30 transfer.',
    cta: 'Request Valuation',
    intent: 'EXCHANGE',
  },
  {
    id: 'test-drive',
    tag: 'Kerala Demo Fleet',
    title: 'Book a Test Drive',
    description: 'Home or showroom drives across Kerala with a Toyota product specialist.',
    cta: 'Schedule Drive',
    intent: 'TEST_DRIVE',
  },
  {
    id: 'price-list',
    tag: 'Kerala RTO Quotes',
    title: 'On-Road Price & EMI',
    description: 'District-wise MVD tax slabs (13%–21%), insurance & TFS finance plans.',
    cta: 'Get Price Sheet',
    intent: 'PRICE_LIST',
  },
  {
    id: 'brochure',
    tag: '2026 Lineup',
    title: 'Brochures & Specs',
    description: 'Official Toyota Bharat catalogs, variant comparisons & ADAS spec sheets.',
    cta: 'Download Specs',
    intent: 'BROCHURE',
  },
];

function ActionIcon({ intent, className = 'w-5 h-5' }: { intent: LeadIntent; className?: string }) {
  switch (intent) {
    case 'EXCHANGE':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M7 16V4m0 0L3.5 7.5M7 4l3.5 3.5" />
          <path d="M17 8v12m0 0l3.5-3.5M17 20l-3.5-3.5" />
        </svg>
      );
    case 'TEST_DRIVE':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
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
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M6 3h9l4 4v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" />
          <path d="M9 9h6" />
          <path d="M9 12.5h5" />
          <path d="M10 9c1.8 0 2.8.8 2.8 2.2S11.8 13.5 10 13.5l3.5 4.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H12v16H5.5A1.5 1.5 0 0 1 4 18.5v-13z" />
          <path d="M12 4h6.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H12V4z" />
          <path d="M7 9h2.5" />
          <path d="M7 13h2.5" />
          <path d="M14.5 9H17" />
        </svg>
      );
  }
}

export default function BannerSlider() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [actionCards, setActionCards] = useState<QuickAction[]>(DEFAULT_ACTIONS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const { openModal } = useLeadStore();

  useEffect(() => {
    fetch('/api/public/store')
      .then((res) => res.json())
      .then((data) => {
        if (data && Array.isArray(data.heroCards) && data.heroCards.length > 0) {
          const mapped: QuickAction[] = data.heroCards.map((c: {
            id: string;
            tag: string;
            title: string;
            description: string;
            cta: string;
            intent: LeadIntent;
          }) => ({
            id: c.id,
            tag: c.tag,
            title: c.title,
            description: c.description,
            cta: c.cta,
            intent: c.intent,
          }));
          setActionCards(mapped);
        }
      })
      .catch((err) => console.log('Hero cards sync error:', err));
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.play().catch((e) => console.log('Autoplay blocked:', e));
    }
  }, []);

  return (
    <section className="relative w-full min-h-[88svh] md:min-h-[760px] lg:min-h-[860px] xl:h-[95dvh] overflow-hidden bg-black flex flex-col justify-end">
      {/* Full-Bleed Background Video */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover opacity-90 scale-[1.02]"
        >
          <source src="/toyota-video.mp4" type="video/mp4" />
        </video>

        {/* Clean Atmospheric Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-black/35 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/30" />
      </div>

      {/* Responsive Hero Action Dock */}
      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 pb-5 md:pb-10 pt-24">
        {/* Mobile (< md): Native Grouped Action Sheet — avoids cramped 2x2 boxes */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="md:hidden rounded-2xl border border-white/[0.12] bg-zinc-950/75 backdrop-blur-xl overflow-hidden divide-y divide-white/[0.08] shadow-2xl"
        >
          {actionCards.map((action) => (
            <button
              key={action.id}
              type="button"
              onClick={() => openModal('', action.intent)}
              className="group w-full flex items-center gap-3.5 px-4 py-3.5 text-left active:bg-white/[0.07] transition-colors focus:outline-none focus-visible:bg-white/[0.06] cursor-pointer"
            >
              <ActionIcon
                intent={action.intent}
                className="w-[18px] h-[18px] text-white/75 group-active:text-[#eb0a1e] transition-colors shrink-0"
              />
              <div className="min-w-0 flex-1">
                <span className="block font-sans text-[14px] font-semibold tracking-tight text-white leading-snug">
                  {action.title}
                </span>
                <span className="block font-sans text-[11px] text-white/50 mt-0.5 truncate">
                  {action.tag} · {action.cta}
                </span>
              </div>
              <ChevronRight
                size={16}
                strokeWidth={1.75}
                className="text-white/35 group-active:text-white group-active:translate-x-0.5 transition-all shrink-0"
              />
            </button>
          ))}
        </motion.div>

        {/* Tablet & Desktop (md+): 4-Column SpotlightCard Dock */}
        <div
          className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 gap-4"
          onMouseLeave={() => setActiveId(null)}
        >
          {actionCards.map((action, idx) => {
            const isHighlighted = activeId === action.id;

            return (
              <motion.div
                key={action.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileTap={{ scale: 0.985 }}
                onMouseEnter={() => setActiveId(action.id)}
                className="relative"
              >
                <SpotlightCard className="h-full bg-zinc-950/65 hover:bg-zinc-900/75 transition-colors duration-300">
                  {/* Framer Motion shared-layout precision top rail */}
                  {isHighlighted && (
                    <motion.div
                      layoutId="hero-card-rail"
                      aria-hidden="true"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="pointer-events-none absolute top-0 inset-x-4 h-[1.5px] bg-gradient-to-r from-transparent via-[#eb0a1e] to-transparent z-20"
                    />
                  )}

                  <button
                    type="button"
                    onFocus={() => setActiveId(action.id)}
                    onBlur={() => setActiveId(null)}
                    onClick={() => openModal('', action.intent)}
                    className="relative z-10 flex h-full w-full flex-col justify-between p-5 lg:p-6 text-left focus:outline-none focus-visible:ring-1 focus-visible:ring-white/40 rounded-2xl cursor-pointer"
                  >
                    <CardHeader className="gap-0">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <div className="flex items-center gap-2 min-w-0">
                          <ActionIcon
                            intent={action.intent}
                            className="w-5 h-5 text-white/75 group-hover:text-[#eb0a1e] transition-colors duration-300 shrink-0"
                          />
                          <span className="font-sans text-[11px] font-medium tracking-[0.06em] uppercase text-white/45 group-hover:text-white/65 transition-colors truncate">
                            {action.tag}
                          </span>
                        </div>
                        <ArrowUpRight
                          size={15}
                          strokeWidth={1.75}
                          className="text-white/30 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 shrink-0"
                        />
                      </div>

                      <CardTitle className="font-sans text-base lg:text-[17px] font-semibold tracking-tight text-white">
                        {action.title}
                      </CardTitle>

                      <CardDescription className="mt-1.5 font-sans text-[13px] text-white/55 font-normal leading-relaxed line-clamp-2">
                        {action.description}
                      </CardDescription>
                    </CardHeader>

                    <CardFooter className="mt-5 pt-3 border-t border-white/[0.08] justify-between w-full text-xs font-medium text-white/70 group-hover:text-white transition-colors">
                      <span className="truncate">{action.cta}</span>
                      <ArrowRight
                        size={13}
                        strokeWidth={1.75}
                        className="text-white/35 group-hover:text-[#eb0a1e] group-hover:translate-x-1 transition-all duration-300 shrink-0"
                      />
                    </CardFooter>
                  </button>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
