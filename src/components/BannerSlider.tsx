"use client";

import { useEffect, useRef, useState, useCallback, useSyncExternalStore } from 'react';
import { motion } from 'framer-motion';
import {
  Gauge,
  ShieldCheck,
  FileSpreadsheet,
  FileText,
  FileCheck,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  type LucideIcon,
} from 'lucide-react';
import { useLeadStore, LeadIntent } from '@/store/useLeadStore';

interface ActionPill {
  label: string;
}

interface QuickAction {
  id: string;
  tag: string;
  subTag: string;
  title: string;
  description: string;
  pillsTitle: string;
  pills: ActionPill[];
  perks: string[];
  cta: string;
  intent: LeadIntent;
  Icon: LucideIcon;
  badge?: string;
  BadgeIcon?: LucideIcon;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'exchange',
    tag: 'TOYOTA U-TRUST',
    subTag: 'MULTI-BRAND CAR TRADE-IN',
    title: 'EXCHANGE & UPGRADE',
    description: 'Trade in any car make or model for a brand-new Toyota. Receive a transparent 203-point doorstep valuation, instant exchange bonus deduction, and guaranteed Kerala MVD ownership transfer.',
    pillsTitle: 'TRANSPARENT 3-STEP APPRAISAL',
    pills: [
      { label: '1. 203-Point Inspection' },
      { label: '2. Spot Exchange Bonus' },
      { label: '3. Legal Form 29/30 Transfer' },
    ],
    perks: ['Any Make & Model Accepted', 'Direct Down-Payment Offset', 'Kerala MVD Transfer Guarantee'],
    cta: 'GET VEHICLE VALUATION',
    intent: 'EXCHANGE',
    Icon: ShieldCheck,
    badge: 'U-TRUST GUARANTEE',
    BadgeIcon: ShieldCheck,
  },
  {
    id: 'test-drive',
    tag: 'OFFICIAL DEMO FLEET',
    subTag: 'DOORSTEP OR SHOWROOM EXPERIENCE',
    title: 'BOOK A TEST DRIVE',
    description: 'Experience Toyota Hybrid Synergy Drive, legendary Fortuner 4x4 capability, or premium Glanza comfort first-hand. Delivered directly to your home or office across Kerala with a product specialist.',
    pillsTitle: 'KERALA DEMO FLEET READY FOR DRIVE',
    pills: [
      { label: 'Innova Hycross Strong Hybrid' },
      { label: 'Fortuner 4x4' },
      { label: 'Hyryder Hybrid' },
      { label: 'Hilux 4x4' },
      { label: 'Toyota Glanza' },
    ],
    perks: ['Home & Office Doorstep Slots', 'Hybrid Real-Mileage Route Demo', 'Dedicated Product Specialist'],
    cta: 'SCHEDULE TEST DRIVE',
    intent: 'TEST_DRIVE',
    Icon: Gauge,
    badge: 'PRIORITY DEMO SLOTS',
    BadgeIcon: Gauge,
  },
  {
    id: 'price-list',
    tag: 'KERALA ON-ROAD PRICING',
    subTag: 'DISTRICT RTO BREAKDOWN & TFS FINANCE',
    title: 'ON-ROAD PRICE & EMI',
    description: 'Get verified Kerala on-road quotations for your district RTO with exact motor vehicle tax slabs (13% / 16% / 21%), insurance packages, and customized Toyota Financial EMI plans.',
    pillsTitle: 'TRANSPARENT COST BREAKDOWN',
    pills: [
      { label: 'District RTO Tax Slabs' },
      { label: 'Toyota Financial EMI' },
      { label: 'TCS & Fastag Rates' },
      { label: 'Zero Hidden Handling Fees' },
    ],
    perks: ['100% Itemized MVD Pricing', 'Low TFS Interest Schemes', 'Instant Delivery to WhatsApp'],
    cta: 'VIEW ON-ROAD PRICE LIST',
    intent: 'PRICE_LIST',
    Icon: FileSpreadsheet,
    badge: 'MVD 2026 TAX RATES',
    BadgeIcon: FileSpreadsheet,
  },
  {
    id: 'brochure',
    tag: 'OFFICIAL TECHNICAL SPECS',
    subTag: '2026 MODEL YEAR CATALOGS',
    title: 'SPEC BROCHURES & TRIM GUIDE',
    description: 'Download comprehensive official Toyota Bharat catalogs packed with technical engine outputs, Kerala variant feature matrices (GX, VX, ZX(O)), safety ratings, and accessories.',
    pillsTitle: 'TECHNICAL DOCUMENTATION',
    pills: [
      { label: 'Variant-by-Variant Comparison' },
      { label: 'Hybrid Battery & Warranty' },
      { label: 'Toyota Safety Sense ADAS' },
      { label: 'Color Swatches & Dimensions' },
    ],
    perks: ['Official Toyota Kirloskar Specs', 'High-Res Digital Catalog', 'Instant Direct PDF Download'],
    cta: 'DOWNLOAD BROCHURE',
    intent: 'BROCHURE',
    Icon: FileText,
    badge: 'OFFICIAL FLEET SPECS',
    BadgeIcon: FileCheck,
  },
];

function subscribe(callback: () => void) {
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
}

function getCardWidthSnapshot() {
  if (typeof window === 'undefined') return 640;
  const w = window.innerWidth;
  if (w < 480) return Math.max(270, Math.min(Math.round(w * 0.82), 340));
  if (w < 640) return Math.min(Math.round(w * 0.82), 420);
  if (w < 1024) return 540;
  if (w < 1440) return 620;
  return 680;
}

function getCardWidthServerSnapshot() {
  return 640;
}

export default function BannerSlider() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [actionCards, setActionCards] = useState<QuickAction[]>(QUICK_ACTIONS);
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isTouched, setIsTouched] = useState(false);

  const isDraggingRef = useRef(false);
  const dragDistanceRef = useRef(0);
  const touchResumeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const cardWidth = useSyncExternalStore(subscribe, getCardWidthSnapshot, getCardWidthServerSnapshot);
  const { openModal, isOpen: isLeadModalOpen } = useLeadStore();

  const isMobile = cardWidth < 480;
  const gap = isMobile ? 14 : 24;
  const AUTOPLAY_DURATION = 5500; // 5.5s autoplay per card

  const isPaused = isHovered || isDragging || isLeadModalOpen || isTouched;

  // Sync with live marketing campaign configuration
  useEffect(() => {
    fetch('/api/public/store')
      .then((res) => res.json())
      .then((data) => {
        if (data && Array.isArray(data.heroCards) && data.heroCards.length > 0) {
          const iconMap: Record<string, LucideIcon> = {
            TEST_DRIVE: Gauge,
            EXCHANGE: ShieldCheck,
            PRICE_LIST: FileSpreadsheet,
            BROCHURE: FileText,
          };
          const badgeIconMap: Record<string, LucideIcon> = {
            TEST_DRIVE: Gauge,
            EXCHANGE: ShieldCheck,
            PRICE_LIST: FileSpreadsheet,
            BROCHURE: FileCheck,
          };
          const mapped: QuickAction[] = data.heroCards.map((c: {
            id: string;
            tag: string;
            subTag: string;
            title: string;
            description: string;
            pillsTitle: string;
            pills: ActionPill[];
            perks: string[];
            cta: string;
            intent: LeadIntent;
            badge?: string;
          }) => ({
            id: c.id,
            tag: c.tag,
            subTag: c.subTag,
            title: c.title,
            description: c.description,
            pillsTitle: c.pillsTitle,
            pills: c.pills,
            perks: c.perks,
            cta: c.cta,
            intent: c.intent,
            Icon: iconMap[c.intent] || Gauge,
            badge: c.badge || undefined,
            BadgeIcon: badgeIconMap[c.intent] || ShieldCheck,
          }));
          setActionCards(mapped);
        }
      })
      .catch((err) => console.log('Hero cards sync error:', err));
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = true;
      videoRef.current.play().catch(e => console.log('Autoplay blocked:', e));
    }
  }, []);

  // Cleanup touch resume timer on unmount
  useEffect(() => {
    return () => {
      if (touchResumeTimeoutRef.current) {
        clearTimeout(touchResumeTimeoutRef.current);
      }
    };
  }, []);

  const handlePrev = useCallback(() => {
    setCurrentIndex(prev => (prev === 0 ? actionCards.length - 1 : prev - 1));
  }, [actionCards.length]);

  const handleNext = useCallback(() => {
    setCurrentIndex(prev => (prev === actionCards.length - 1 ? 0 : prev + 1));
  }, [actionCards.length]);

  // Touch handlers to pause autoplay during touch gestures and allow reading
  const handleTouchStart = () => {
    setIsTouched(true);
    if (touchResumeTimeoutRef.current) {
      clearTimeout(touchResumeTimeoutRef.current);
    }
  };

  const handleTouchEnd = () => {
    if (touchResumeTimeoutRef.current) {
      clearTimeout(touchResumeTimeoutRef.current);
    }
    // Resume autoplay 7 seconds after touch interaction ends
    touchResumeTimeoutRef.current = setTimeout(() => {
      setIsTouched(false);
    }, 7000);
  };

  // Smooth Autoplay interval with clean reset on slide change / interaction
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex(prev => (prev === actionCards.length - 1 ? 0 : prev + 1));
    }, AUTOPLAY_DURATION);

    return () => clearInterval(timer);
  }, [isPaused, currentIndex, actionCards.length]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlePrev, handleNext]);

  return (
    <div
      className="w-full relative min-h-[660px] sm:min-h-[740px] md:min-h-[780px] lg:min-h-[880px] xl:h-[95dvh] overflow-hidden bg-black flex flex-col justify-end touch-pan-y"
      style={{ touchAction: 'pan-y' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Background Video */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <video 
          ref={videoRef}
          autoPlay 
          loop 
          muted 
          playsInline 
          className="w-full h-full object-cover opacity-90 scale-105 transition-transform duration-1000"
        >
          <source src="/toyota-video.mp4" type="video/mp4" />
        </video>
        
        {/* Subtle cinematic gradient fade towards the bottom */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/40 pointer-events-none" />
      </div>

      {/* Center-Stage Carousel Container */}
      <div 
        className="relative z-10 w-full overflow-hidden pb-8 sm:pb-12 touch-pan-y"
        style={{ touchAction: 'pan-y' }}
      >
        {/* Center-Stage Carousel Track */}
        <div 
          className="relative w-full overflow-visible py-4 touch-pan-y"
          style={{ touchAction: 'pan-y' }}
        >
          <div className="relative w-full" style={{ height: 'auto', touchAction: 'pan-y' }}>
            <motion.div
              className="flex items-center touch-pan-y"
              style={{
                position: 'relative',
                left: '50%',
                gap: `${gap}px`,
                cursor: isDragging ? 'grabbing' : 'grab',
                touchAction: 'pan-y',
              }}
              animate={{
                x: -(currentIndex * (cardWidth + gap) + cardWidth / 2),
              }}
              transition={{
                type: 'spring',
                stiffness: 320,
                damping: 32,
                mass: 0.5,
              }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.7}
              onDragStart={() => {
                setIsDragging(true);
                isDraggingRef.current = true;
                dragDistanceRef.current = 0;
              }}
              onDrag={(_, info) => {
                dragDistanceRef.current += Math.abs(info.delta.x);
              }}
              onDragEnd={(_, info) => {
                setIsDragging(false);
                setTimeout(() => {
                  isDraggingRef.current = false;
                  dragDistanceRef.current = 0;
                }, 120);

                const swipeThreshold = 25;
                const velocityThreshold = 180;
                if (info.offset.x < -swipeThreshold || info.velocity.x < -velocityThreshold) {
                  handleNext();
                } else if (info.offset.x > swipeThreshold || info.velocity.x > velocityThreshold) {
                  handlePrev();
                }
              }}
            >
              {actionCards.map((action, idx) => {
                const { Icon, BadgeIcon } = action;
                const isActive = currentIndex === idx;

                return (
                  <motion.div
                    key={action.id}
                    onClick={(e) => {
                      if (isDraggingRef.current || dragDistanceRef.current > 6) {
                        e.stopPropagation();
                        return;
                      }
                      if (isActive) {
                        openModal('', action.intent);
                      } else {
                        setCurrentIndex(idx);
                      }
                    }}
                    animate={{
                      scale: isActive ? 1 : 0.93,
                      opacity: isActive ? 1 : 0.45,
                    }}
                    transition={{
                      duration: 0.35,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`relative shrink-0 rounded-2xl sm:rounded-[22px] border transition-all duration-500 ease-[0.25,1,0.5,1] overflow-hidden p-5 sm:p-7 md:p-8 flex flex-col justify-between touch-pan-y select-none ${
                      isActive
                        ? 'border-white/20 bg-gradient-to-b from-white/[0.08] via-black/90 to-black/95 backdrop-blur-2xl shadow-[0_30px_70px_rgba(0,0,0,0.95),0_0_40px_rgba(235,10,30,0.08),inset_0_1px_0_0_rgba(255,255,255,0.18)] z-20 cursor-pointer'
                        : 'border-white/10 bg-black/60 backdrop-blur-md shadow-lg z-10 cursor-pointer hover:opacity-75 hover:border-white/20'
                    }`}
                    style={{
                      width: `${cardWidth}px`,
                      minHeight: isMobile ? '320px' : '340px',
                      touchAction: 'pan-y',
                    }}
                  >
                    {/* Ambient Interior Depth Glow */}
                    <div
                      className={`absolute inset-0 rounded-2xl sm:rounded-[22px] bg-gradient-to-br from-white/[0.04] via-transparent to-[#eb0a1e]/[0.06] transition-opacity duration-700 pointer-events-none ${
                        isActive ? 'opacity-100' : 'opacity-0'
                      }`}
                    />

                    {/* Card Header */}
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-3 sm:mb-4">
                        <div className="flex items-center gap-2.5 sm:gap-3">
                          {/* Automotive Precision Icon Container */}
                          <div
                            className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all duration-500 shrink-0 ${
                              isActive
                                ? 'border border-white/25 bg-white/[0.08] text-white shadow-[0_4px_20px_rgba(0,0,0,0.5)]'
                                : 'border border-white/10 bg-white/[0.03] text-white/70'
                            }`}
                          >
                            <Icon size={isMobile ? 18 : 22} strokeWidth={1.8} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 sm:gap-2">
                              {isActive && (
                                <span className="w-1.5 h-1.5 rounded-full bg-[#eb0a1e] animate-pulse shrink-0" />
                              )}
                              <span className="font-display text-[9px] font-bold tracking-[0.2em] sm:tracking-[0.25em] text-[#eb0a1e] uppercase truncate block">
                                {action.tag}
                              </span>
                            </div>
                            <span className="font-display text-[8.5px] sm:text-[9px] font-medium tracking-[0.15em] text-white/50 uppercase truncate block">
                              {action.subTag}
                            </span>
                          </div>
                        </div>

                        {action.badge && (
                          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 text-[9px] font-display font-bold tracking-[0.18em] uppercase rounded-full bg-white/[0.06] border border-white/15 text-white/85 shadow-sm">
                            {BadgeIcon ? (
                              <BadgeIcon size={11} strokeWidth={2} className="text-[#eb0a1e]" />
                            ) : (
                              <Icon size={11} strokeWidth={2} className="text-[#eb0a1e]" />
                            )}
                            {action.badge}
                          </span>
                        )}
                      </div>

                      {/* Card Title */}
                      <h3 className="font-druk text-2xl sm:text-3xl md:text-4xl text-white uppercase tracking-wider mb-2 leading-tight">
                        {action.title}
                      </h3>

                      {/* Card Description */}
                      <p className="font-sans text-xs sm:text-sm text-white/75 font-light leading-relaxed mb-3 sm:mb-4 line-clamp-2 sm:line-clamp-none">
                        {action.description}
                      </p>

                      {/* Action Pills Section */}
                      <div className="mb-3 sm:mb-4">
                        <span className="font-display text-[8px] font-bold tracking-[0.25em] text-white/40 uppercase block mb-1.5 sm:mb-2">
                          {action.pillsTitle}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {action.pills.map((pill, pIdx) => (
                            <span
                              key={pIdx}
                              className="px-2.5 py-1 text-[9px] sm:text-[10px] font-display font-semibold tracking-wider uppercase rounded-lg bg-white/[0.04] border border-white/15 text-white/85 backdrop-blur-sm"
                            >
                              {pill.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="relative z-10 pt-3 sm:pt-4 border-t border-white/10 mt-auto">
                      {/* Perks */}
                      <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-5 gap-y-2 mb-3 sm:mb-4 text-[9.5px] sm:text-[10px] font-display font-medium tracking-wider text-white/75 uppercase">
                        {action.perks.map((perk, kIdx) => (
                          <div key={kIdx} className="flex items-center gap-1.5 shrink-0">
                            <div className="w-3.5 h-3.5 rounded-full bg-[#eb0a1e]/15 border border-[#eb0a1e]/40 flex items-center justify-center shrink-0">
                              <Check size={9} strokeWidth={2.6} className="text-[#ff4d5a]" />
                            </div>
                            <span className="whitespace-nowrap">{perk}</span>
                          </div>
                        ))}
                      </div>

                      {/* CTA Button */}
                      <div className="flex items-center justify-between pt-1 sm:pt-2 text-[11px] font-display font-bold tracking-[0.2em] uppercase text-white group-hover:text-[#eb0a1e] transition-colors">
                        <span className="flex items-center gap-2">
                          {action.cta}
                          <ArrowRight size={16} className="text-[#eb0a1e]" />
                        </span>
                        <span className="text-[10px] text-white/40 font-mono tracking-widest hidden sm:inline">
                          NIPPON TOYOTA KERALA
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>

        {/* Bottom Pagination Circles with Circular Countdown Progress Ring & Touch Prev/Next Buttons */}
        <div className="flex justify-center items-center gap-3 sm:gap-4 mt-6">
          {/* Prev Touch Button */}
          <button
            type="button"
            onClick={handlePrev}
            className="w-8 h-8 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.12] active:scale-95 flex items-center justify-center text-white/80 hover:text-white transition-all backdrop-blur-md focus:outline-none"
            aria-label="Previous card"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex items-center gap-2.5 sm:gap-3.5">
            {actionCards.map((action, dotIdx) => {
              const isActive = currentIndex === dotIdx;
              return (
                <button
                  key={dotIdx}
                  type="button"
                  onClick={() => setCurrentIndex(dotIdx)}
                  className="group relative flex items-center justify-center w-8 h-8 p-0 focus:outline-none transition-transform"
                  aria-label={`Go to slide ${dotIdx + 1}: ${action.title}`}
                >
                  {isActive ? (
                    <div className="relative w-7 h-7 flex items-center justify-center">
                      {/* SVG Circular Countdown Ring */}
                      <svg className="w-7 h-7 -rotate-90 origin-center" viewBox="0 0 28 28">
                        {/* Outer Dim Track Circle */}
                        <circle
                          cx="14"
                          cy="14"
                          r="11"
                          fill="none"
                          stroke="rgba(255, 255, 255, 0.15)"
                          strokeWidth="1.5"
                        />
                        {/* Active Smooth Animated Progress Circle */}
                        <motion.circle
                          key={`circle-progress-${currentIndex}-${isPaused}`}
                          cx="14"
                          cy="14"
                          r="11"
                          fill="none"
                          stroke="#eb0a1e"
                          strokeWidth="2"
                          strokeDasharray={69.12}
                          strokeLinecap="round"
                          initial={{ strokeDashoffset: 69.12 }}
                          animate={{ strokeDashoffset: isPaused ? undefined : 0 }}
                          transition={{
                            duration: isPaused ? 0 : AUTOPLAY_DURATION / 1000,
                            ease: 'linear',
                          }}
                        />
                      </svg>
                      {/* Center Active Dot */}
                      <div className="absolute w-2 h-2 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)]" />
                    </div>
                  ) : (
                    <div className="w-2.5 h-2.5 rounded-full bg-white/25 group-hover:bg-white/70 group-hover:scale-125 transition-all duration-300" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Next Touch Button */}
          <button
            type="button"
            onClick={handleNext}
            className="w-8 h-8 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.12] active:scale-95 flex items-center justify-center text-white/80 hover:text-white transition-all backdrop-blur-md focus:outline-none"
            aria-label="Next card"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
