"use client";

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Plus,
  Minus,
  Check,
  FileText,
  Receipt,
  Gauge,
  Cog,
  Compass,
  Users,
  Sun,
  Volume2,
  ShieldCheck,
  Cpu,
  Sparkles,
  Zap,
  BatteryCharging,
  Ruler,
  Fuel,
  MapPin,
  Clock,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import {
  INITIAL_SHOWCASE,
  formatVehicleTitle,
  formatVariantPrice,
  getHeadlineMetrics,
  getSwatchStyle,
  mapStoreVehicle,
  resolveVehicleSlug,
  stripToyotaPrefix,
  type ShowcaseVehicle,
  type StoreVehiclePayload,
} from '@/data/showcaseCatalog';
import { useLeadStore } from '@/store/useLeadStore';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { fetchPublicStore, getCachedPublicStore } from '@/lib/publicStoreClient';
import type { BranchLocation, RegionalRTOConfig } from '@/lib/types/admin';
import {
  parseVariantPriceToLakhs,
  formatLakhsPrice,
  computeKeralaOnRoadLakhs,
  computeEstimatedEmi,
  formatInrMonthly,
} from '@/lib/keralaPricing';

const FALLBACK_BRANCHES: Pick<BranchLocation, 'id' | 'name' | 'city' | 'address' | 'timing'>[] = [
  {
    id: 'kalamassery',
    name: 'Nippon Toyota · Kalamassery (NH-544)',
    city: 'Kochi',
    address: 'XIX/9C, Nippon Towers, HMT Junction, Kalamassery, Kochi',
    timing: 'Mon – Sat · 9:00 AM – 7:00 PM',
  },
  {
    id: 'nettoor',
    name: 'Nippon Toyota · Nettoor (NH-66)',
    city: 'Kochi',
    address: 'NH-66 Bypass, Nettoor, Maradu, Kochi',
    timing: 'Mon – Sat · 9:00 AM – 7:00 PM',
  },
  {
    id: 'trivandrum',
    name: 'Nippon Toyota · Kazhakootam',
    city: 'Trivandrum',
    address: 'NH-66 Bypass, Kazhakootam, Thiruvananthapuram',
    timing: 'Mon – Sat · 9:00 AM – 7:00 PM',
  },
];

interface VehicleDetailViewProps {
  slug: string;
  initialVehicles?: StoreVehiclePayload[];
  initialBranches?: BranchLocation[];
  initialRtoConfig?: RegionalRTOConfig;
}

function SpecIcon({ label }: { label: string }) {
  const l = label.toLowerCase();
  const cls = 'w-4 h-4 text-zinc-600 shrink-0';
  if (l.includes('battery') || l.includes('charging')) return <BatteryCharging className={cls} strokeWidth={1.75} />;
  if (l.includes('range') || l.includes('efficiency')) return <Fuel className={cls} strokeWidth={1.75} />;
  if (l.includes('power') || l.includes('torque') || l.includes('0-100')) return <Gauge className={cls} strokeWidth={1.75} />;
  if (l.includes('engine')) return <Zap className={cls} strokeWidth={1.75} />;
  if (l.includes('transmission')) return <Cog className={cls} strokeWidth={1.75} />;
  if (l.includes('drive') || l.includes('awd') || l.includes('turning')) return <Compass className={cls} strokeWidth={1.75} />;
  if (l.includes('seat')) return <Users className={cls} strokeWidth={1.75} />;
  if (l.includes('sunroof') || l.includes('headlamp')) return <Sun className={cls} strokeWidth={1.75} />;
  if (l.includes('audio')) return <Volume2 className={cls} strokeWidth={1.75} />;
  return <Ruler className={cls} strokeWidth={1.75} />;
}

function FeatureCategoryIcon({ category }: { category: string }) {
  const c = category.toLowerCase();
  if (c.includes('safety')) return <ShieldCheck size={14} className="text-[#e30a1e]" strokeWidth={2} />;
  if (c.includes('tech')) return <Cpu size={14} className="text-indigo-600" strokeWidth={2} />;
  return <Sparkles size={14} className="text-amber-600" strokeWidth={2} />;
}

export default function VehicleDetailView({
  slug,
  initialVehicles,
  initialBranches,
  initialRtoConfig,
}: VehicleDetailViewProps) {
  const canonicalSlug = resolveVehicleSlug(slug);
  const { openModal } = useLeadStore();

  const [carList, setCarList] = useState<ShowcaseVehicle[]>(() => {
    if (initialVehicles && initialVehicles.length > 0) {
      return initialVehicles.map(mapStoreVehicle);
    }
    const cached = getCachedPublicStore()?.vehicles;
    if (cached && cached.length > 0) {
      return (cached as StoreVehiclePayload[]).map(mapStoreVehicle);
    }
    return INITIAL_SHOWCASE;
  });
  const [branches, setBranches] = useState<Pick<BranchLocation, 'id' | 'name' | 'city' | 'address' | 'timing'>[]>(() => {
    if (initialBranches && initialBranches.length > 0) return initialBranches;
    const cached = getCachedPublicStore()?.branches;
    return cached && cached.length > 0 ? cached : FALLBACK_BRANCHES;
  });
  const [rtoConfig, setRtoConfig] = useState<RegionalRTOConfig | null>(() => (
    initialRtoConfig ?? getCachedPublicStore()?.rtoConfig ?? null
  ));
  const [priceMode, setPriceMode] = useState<'ex' | 'onroad'>('ex');
  const [selectedVariantIdx, setSelectedVariantIdx] = useState<number>(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState<number>(0);
  const [selectedFeatureTab, setSelectedFeatureTab] = useState<string>('');
  const [selectedBranchId, setSelectedBranchId] = useState<string>('');
  const [callbackName, setCallbackName] = useState('');
  const [callbackPhone, setCallbackPhone] = useState('');
  const [callbackStatus, setCallbackStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [trimMenuOpen, setTrimMenuOpen] = useState<boolean>(false);
  const [photoScale, setPhotoScale] = useState<number>(1);
  const trimMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialVehicles && initialVehicles.length > 0) return;
    fetchPublicStore().then((data) => {
      if (data && Array.isArray(data.vehicles) && data.vehicles.length > 0) {
        const mapped = (data.vehicles as StoreVehiclePayload[]).map(mapStoreVehicle);
        setCarList(mapped);
      }
      if (data?.branches && data.branches.length > 0) {
        setBranches(data.branches);
      }
      if (data?.rtoConfig) {
        setRtoConfig(data.rtoConfig);
      }
    });
  }, [initialVehicles]);

  useEffect(() => {
    if (!trimMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (trimMenuRef.current && !trimMenuRef.current.contains(e.target as Node)) {
        setTrimMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTrimMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [trimMenuOpen]);

  const activeIdx = useMemo(() => {
    const found = carList.findIndex((c) => c.id === canonicalSlug);
    return found >= 0 ? found : 0;
  }, [carList, canonicalSlug]);

  const activeCar = carList[activeIdx] || INITIAL_SHOWCASE[0];
  const prevCar = carList[(activeIdx - 1 + carList.length) % carList.length];
  const nextCar = carList[(activeIdx + 1) % carList.length];

  const cleanTitle = stripToyotaPrefix(activeCar.fullName);

  const activeColor = activeCar.colors[selectedColorIdx] || activeCar.colors[0];
  const activeVariant = activeCar.variants[selectedVariantIdx] || activeCar.variants[0];
  const headlineMetrics = useMemo(() => getHeadlineMetrics(activeCar.specs), [activeCar.specs]);

  const featureCategories = useMemo(
    () => activeCar.features.map((g) => g.category),
    [activeCar.features]
  );

  const activeFeatureCategory = featureCategories.includes(selectedFeatureTab)
    ? selectedFeatureTab
    : featureCategories[0] || '';

  const activeFeatureGroup = useMemo(
    () => activeCar.features.find((g) => g.category === activeFeatureCategory) || activeCar.features[0],
    [activeCar.features, activeFeatureCategory]
  );

  const isElectrified = useMemo(() => {
    const fuelText = `${activeVariant?.fuel || ''} ${activeCar.category.join(' ')}`.toLowerCase();
    return fuelText.includes('ev') || fuelText.includes('electric') || fuelText.includes('hybrid');
  }, [activeVariant, activeCar.category]);

  const isEVVehicle = useMemo(() => {
    return activeCar.category.some((c) => c.toLowerCase() === 'ev') || /electric/i.test(activeVariant?.fuel || '');
  }, [activeCar.category, activeVariant]);

  const getTrimDisplayPrice = (rawPrice?: string): string => {
    if (!rawPrice) return activeCar.exShowroomRange;
    if (priceMode === 'ex') return formatVariantPrice(rawPrice);
    const exLakhs = parseVariantPriceToLakhs(rawPrice);
    if (!exLakhs) return activeCar.onRoadKochiRange;
    return formatLakhsPrice(computeKeralaOnRoadLakhs(exLakhs, isEVVehicle, rtoConfig));
  };

  const displayedPrice = activeVariant?.price
    ? getTrimDisplayPrice(activeVariant.price)
    : priceMode === 'onroad'
    ? activeCar.onRoadKochiRange
    : activeCar.exShowroomRange;

  const estimatedEmiText = useMemo(() => {
    const exLakhs = parseVariantPriceToLakhs(activeVariant?.price || activeCar.exShowroomRange);
    if (!exLakhs) return '';
    const principal =
      priceMode === 'onroad'
        ? computeKeralaOnRoadLakhs(exLakhs, isEVVehicle, rtoConfig)
        : exLakhs;
    return formatInrMonthly(computeEstimatedEmi(principal, rtoConfig));
  }, [activeVariant, activeCar.exShowroomRange, priceMode, isEVVehicle, rtoConfig]);

  const selectedBranch = useMemo(() => {
    return branches.find((b) => b.id === selectedBranchId) || branches[0];
  }, [branches, selectedBranchId]);

  const handleInlineCallback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!callbackName.trim() || callbackPhone.trim().length < 10) return;
    setCallbackStatus('submitting');
    try {
      const targetSummary = [
        activeCar.name,
        activeVariant?.name,
        activeColor?.name,
      ]
        .filter(Boolean)
        .join(' · ');

      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadType: 'SALES',
          name: callbackName.trim(),
          phone: callbackPhone.trim(),
          targetCar: targetSummary,
          location: selectedBranch?.name || 'Kochi',
          extraInfo: `${priceMode === 'onroad' ? 'On-Road Kochi' : 'Ex-Showroom'} inquiry (${displayedPrice})`,
        }),
      });
      if (!res.ok) throw new Error('Failed');
      setCallbackStatus('success');
      setCallbackName('');
      setCallbackPhone('');
    } catch {
      setCallbackStatus('error');
    }
  };

  const triggerZoom = (delta: number) => {
    setPhotoScale((s) =>
      delta < 0 ? Math.min(1.18, +(s + 0.08).toFixed(2)) : Math.max(0.94, +(s - 0.08).toFixed(2))
    );
  };

  return (
    <div className="bg-white text-[#1d1d1f] w-full">
      <div className="max-w-[1720px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-start lg:h-[calc(100dvh-65px)] lg:overflow-hidden">
        {/* LEFT: Fixed Full-Viewport Clean Car Stage */}
        <div className="lg:col-span-7 xl:col-span-8 lg:h-full bg-white relative flex flex-col justify-between overflow-hidden">
          {/* Top Navigation Overlay */}
          <div className="relative z-40 px-5 sm:px-8 pt-5 pb-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Link
                href="/#vehicles"
                className="inline-flex items-center gap-2 rounded-xl bg-[#f5f5f7] hover:bg-[#eaecef] px-4 py-2 text-xs sm:text-[13px] font-medium text-[#1d1d1f] transition-colors"
              >
                <ArrowLeft size={14} strokeWidth={1.75} />
                <span>Back to Lineup</span>
              </Link>
              <span className="hidden sm:inline text-xs font-medium text-zinc-600">
                Lineup / {cleanTitle}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={`/vehicles/${prevCar.id}`}
                className="inline-flex items-center gap-1 rounded-xl bg-[#f5f5f7] hover:bg-[#eaecef] px-3.5 py-2 text-xs font-medium text-zinc-700 hover:text-[#1d1d1f] transition-colors"
              >
                <ChevronLeft size={14} />
                <span>{formatVehicleTitle(prevCar.name)}</span>
              </Link>
              <Link
                href={`/vehicles/${nextCar.id}`}
                className="inline-flex items-center gap-1 rounded-xl bg-[#f5f5f7] hover:bg-[#eaecef] px-3.5 py-2 text-xs font-medium text-zinc-700 hover:text-[#1d1d1f] transition-colors"
              >
                <span>{formatVehicleTitle(nextCar.name)}</span>
                <ChevronRight size={14} />
              </Link>
            </div>
          </div>

          {/* Pure White Studio Canvas */}
          <div className="relative w-full h-[360px] sm:h-[460px] lg:h-auto lg:flex-1 min-h-0 bg-white px-4 sm:px-8 overflow-hidden">
            {/* Soft Squircle Zoom Control */}
            <div className="absolute right-5 sm:right-8 bottom-5 z-40 flex items-center rounded-xl bg-white/95 ring-1 ring-black/[0.06] shadow-[0_2px_10px_rgba(0,0,0,0.06)] divide-x divide-zinc-200/70 overflow-hidden">
              <button
                type="button"
                onClick={() => triggerZoom(0.75)}
                aria-label="Zoom out"
                className="w-9 h-9 flex items-center justify-center text-zinc-700 hover:text-zinc-950 hover:bg-zinc-50 transition-colors cursor-pointer"
              >
                <Minus size={14} strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => triggerZoom(-0.75)}
                aria-label="Zoom in"
                className="w-9 h-9 flex items-center justify-center text-zinc-700 hover:text-zinc-950 hover:bg-zinc-50 transition-colors cursor-pointer"
              >
                <Plus size={14} strokeWidth={1.75} />
              </button>
            </div>

            <motion.div
              key={activeCar.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: photoScale }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 flex items-center justify-center px-6 py-6 sm:px-14 sm:py-10"
            >
              <div className="relative w-full h-full">
                <Image
                  src={activeCar.image}
                  alt={cleanTitle}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-contain drop-shadow-[0_28px_34px_rgba(15,23,42,0.12)]"
                  priority
                />
              </div>
            </motion.div>
          </div>
        </div>

        {/* RIGHT: Curated Scrollable Configurator & Specifications Panel */}
        <div className="lg:col-span-5 xl:col-span-4 lg:h-full lg:overflow-y-auto lg:border-l lg:border-zinc-100 bg-white flex flex-col justify-between min-w-0">
          <div className="px-5 sm:px-8 lg:px-10 pt-7 sm:pt-9 pb-6 space-y-8">
            {/* 1. Centered Model Heading & Key Telemetry */}
            <div className="space-y-5">
              <div className="text-center">
                {activeCar.badge && (
                  <Badge variant="accent" className="mb-2.5">
                    {formatVehicleTitle(activeCar.badge)}
                  </Badge>
                )}
                <h1 className="font-display text-3xl sm:text-[40px] font-semibold tracking-[-0.03em] text-[#1d1d1f] leading-[1.08]">
                  {cleanTitle}
                </h1>
              </div>

              {headlineMetrics.length > 0 && (
                <div className="grid grid-cols-3 divide-x divide-zinc-200/70 py-3.5 border-y border-zinc-100 text-center">
                  {headlineMetrics.map((metric) => (
                    <div key={metric.label} className="px-2 min-w-0">
                      <div className="font-sans text-[16px] sm:text-[18px] font-semibold text-[#1d1d1f] tracking-tight whitespace-nowrap tabular-nums">
                        {metric.value}
                      </div>
                      <div className="text-xs font-medium text-zinc-600 mt-0.5 whitespace-nowrap">
                        {metric.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 2. Pricing Mode Toggle */}
            <SegmentedTabs
              layoutId="detail-price-mode"
              value={priceMode}
              onChange={setPriceMode}
              className="w-full grid grid-cols-2"
              options={[
                { value: 'ex', label: 'Ex-Showroom' },
                { value: 'onroad', label: 'On-Road Kochi' },
              ]}
            />

            {/* 2b. Configuration Summary Card + Trade-In CTA */}
            {activeVariant && (
              <div className="space-y-3">
                <div className="rounded-2xl border border-zinc-200/90 bg-white p-4 space-y-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-zinc-100">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#1d1d1f] truncate">
                        {activeVariant.name}
                      </div>
                      <div className="text-xs text-zinc-600 mt-0.5">
                        {activeVariant.fuel} · {activeVariant.transmission}
                        {estimatedEmiText ? ` · Est. ${estimatedEmiText}` : ''}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-display text-base font-semibold text-[#1d1d1f] tabular-nums">
                        {displayedPrice}
                      </div>
                      <div className="text-[11px] text-zinc-500">
                        {priceMode === 'ex' ? 'Ex-Showroom' : 'Est. On-Road'}
                      </div>
                    </div>
                  </div>

                  <ul className="space-y-2 text-xs text-zinc-700">
                    {activeColor && (
                      <li className="flex items-center gap-2.5">
                        <span
                          className="w-3.5 h-3.5 rounded-[4px] ring-1 ring-black/15 shrink-0"
                          style={getSwatchStyle(activeColor)}
                        />
                        <span className="font-medium text-[#1d1d1f]">{activeColor.name}</span>
                      </li>
                    )}
                    {activeCar.specs.slice(0, 2).map((s) => (
                      <li key={s.label} className="flex items-center gap-2.5">
                        <SpecIcon label={s.label} />
                        <span>
                          <span className="text-zinc-500">{s.label}:</span>{' '}
                          <span className="font-medium text-[#1d1d1f]">{s.value}</span>
                        </span>
                      </li>
                    ))}
                    {activeCar.features[0]?.items.slice(0, 2).map((feat) => (
                      <li key={feat} className="flex items-center gap-2.5">
                        <Check size={14} className="text-[#1d1d1f] shrink-0" strokeWidth={2} />
                        <span className="text-zinc-700">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => openModal(activeCar.name, 'EXCHANGE')}
                  className="w-full flex items-center justify-between rounded-xl bg-[#f6f6f8] hover:bg-[#ededf1] px-4 py-2.5 text-xs font-medium text-[#1d1d1f] transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2">
                    <ArrowLeftRight size={14} className="text-zinc-700" strokeWidth={1.75} />
                    <span>Get Trade-In Value</span>
                  </span>
                  <ArrowRight size={13} className="text-zinc-500" />
                </button>
              </div>
            )}

            {/* 3. Trim Selection: Interactive Option Cards (<= 3 trims) or Clean In-House Selector */}
            {activeCar.variants.length > 0 && (
              <div className="space-y-2.5 relative" ref={trimMenuRef}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-800">Select Trim</span>
                  <span className="font-medium text-zinc-600">
                    {activeCar.variants.length === 1
                      ? 'Standard Grade'
                      : `${activeCar.variants.length} options`}
                  </span>
                </div>

                {activeCar.variants.length <= 3 ? (
                  <div className="space-y-2">
                    {activeCar.variants.map((v, idx) => {
                      const isSelected = idx === selectedVariantIdx;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => setSelectedVariantIdx(idx)}
                          className={`w-full flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 text-left transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-white ring-[1.5px] ring-[#1d1d1f] shadow-[0_6px_20px_-6px_rgba(15,23,42,0.12)]'
                              : 'bg-[#f6f6f8] hover:bg-[#efeff3] ring-1 ring-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`w-4 h-4 rounded-md flex items-center justify-center border transition-colors shrink-0 ${
                                isSelected
                                  ? 'border-[#e30a1e] bg-[#e30a1e]'
                                  : 'border-zinc-300 bg-white'
                              }`}
                            >
                              {isSelected && <Check size={11} className="text-white" strokeWidth={2.5} />}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[#1d1d1f] truncate">
                                {v.name}
                              </div>
                              <div className="text-xs font-medium text-zinc-600 mt-0.5">
                                {v.fuel} · {v.transmission}
                              </div>
                            </div>
                          </div>
                          <div className="text-sm font-semibold text-[#1d1d1f] tabular-nums shrink-0">
                            {getTrimDisplayPrice(v.price)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setTrimMenuOpen((o) => !o)}
                      aria-expanded={trimMenuOpen}
                      className="w-full flex items-center justify-between gap-3 rounded-xl bg-[#f6f6f8] hover:bg-[#efeff3] px-4 py-3.5 text-left transition-colors cursor-pointer ring-1 ring-black/[0.04]"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#1d1d1f] truncate">
                          {activeVariant?.name}
                        </div>
                        <div className="text-xs font-medium text-zinc-600 mt-0.5">
                          {activeVariant?.fuel} · {activeVariant?.transmission}
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="text-sm font-semibold text-[#1d1d1f] tabular-nums">
                          {getTrimDisplayPrice(activeVariant?.price)}
                        </span>
                        <ChevronDown
                          size={16}
                          className={`text-zinc-700 transition-transform duration-200 ${
                            trimMenuOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </div>
                    </button>

                    <AnimatePresence>
                      {trimMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16 }}
                          className="absolute left-0 right-0 top-full mt-2 z-50 rounded-2xl bg-white p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.14)] ring-1 ring-black/[0.06] max-h-64 overflow-y-auto"
                        >
                          {activeCar.variants.map((v, idx) => {
                            const isSelected = idx === selectedVariantIdx;
                            return (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() => {
                                  setSelectedVariantIdx(idx);
                                  setTrimMenuOpen(false);
                                }}
                                className={`w-full flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#f4f4f7] text-[#1d1d1f]'
                                    : 'hover:bg-[#f8f8fa] text-zinc-700'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="text-[13px] font-semibold text-[#1d1d1f] truncate">
                                    {v.name}
                                  </div>
                                  <div className="text-[11px] font-medium text-zinc-600">
                                    {v.fuel} · {v.transmission}
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="font-sans text-[13px] font-semibold text-[#1d1d1f] tabular-nums">
                                    {getTrimDisplayPrice(v.price)}
                                  </span>
                                  {isSelected && (
                                    <Check size={14} className="text-[#e30a1e]" strokeWidth={2} />
                                  )}
                                </div>
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </>
                )}
              </div>
            )}

            {/* 4. Exterior Colours with Authentic Dual-Tone Swatches */}
            {activeCar.colors.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-800">Exterior Colour</span>
                  <div className="flex items-center gap-2 min-w-0">
                    {activeColor?.dualTone && (
                      <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-700">
                        Dual-Tone
                      </span>
                    )}
                    <span className="font-medium text-zinc-700 truncate max-w-[190px]">
                      {activeColor?.name}
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {activeCar.colors.map((c, idx) => {
                    const isSelected = idx === selectedColorIdx;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedColorIdx(idx)}
                        title={c.name}
                        aria-label={c.name}
                        className="relative w-8 h-8 rounded-lg shadow-[inset_0_1px_3px_rgba(255,255,255,0.28),inset_0_-1px_3px_rgba(0,0,0,0.18)] ring-1 ring-black/15 hover:scale-105 transition-transform cursor-pointer"
                        style={getSwatchStyle(c)}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="detail-color-ring"
                            transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                            className="pointer-events-none absolute -inset-1 rounded-[11px] ring-[1.5px] ring-zinc-900"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. Quick Buyer Tools */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => openModal(activeCar.name, 'BROCHURE')}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#f6f6f8] hover:bg-[#ededf1] py-2.5 px-3 text-xs font-medium text-zinc-800 transition-colors cursor-pointer"
              >
                <FileText size={14} className="text-zinc-700" strokeWidth={1.75} />
                <span>Download Brochure</span>
              </button>
              <button
                type="button"
                onClick={() => openModal(activeCar.name, 'PRICE_LIST')}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#f6f6f8] hover:bg-[#ededf1] py-2.5 px-3 text-xs font-medium text-zinc-800 transition-colors cursor-pointer"
              >
                <Receipt size={14} className="text-zinc-700" strokeWidth={1.75} />
                <span>On-Road Price Sheet</span>
              </button>
            </div>

            {/* 6. Curated Technical Specifications Sheet */}
            {activeCar.specs.length > 0 && (
              <div className="pt-6 border-t border-zinc-100 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-semibold text-[#1d1d1f] tracking-tight">
                    Technical Specifications
                  </h2>
                  <span className="text-[11px] font-medium text-zinc-600">
                    {activeCar.specs.length} specs
                  </span>
                </div>

                <div className="rounded-2xl border border-zinc-200/80 bg-white divide-y divide-zinc-100 overflow-hidden">
                  {activeCar.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-[#fafafa] transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <SpecIcon label={spec.label} />
                        <span className="text-xs font-medium text-zinc-600 truncate">
                          {spec.label}
                        </span>
                      </div>
                      <span className="text-[13px] font-semibold text-[#1d1d1f] text-right leading-snug">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. Engaging Tabbed Equipment & Highlights */}
            {activeCar.features.length > 0 && (
              <div className="pt-6 border-t border-zinc-100 space-y-4">
                <h2 className="font-display text-base font-semibold text-[#1d1d1f] tracking-tight">
                  Equipment &amp; Highlights
                </h2>

                <SegmentedTabs
                  layoutId="detail-feature-category"
                  value={activeFeatureCategory}
                  onChange={setSelectedFeatureTab}
                  className="w-full flex flex-wrap"
                  itemClassName="flex-1 text-center px-3 py-1.5"
                  options={activeCar.features.map((group) => ({
                    value: group.category,
                    label: group.category.replace(/\s*&\s*Style/, ''),
                  }))}
                />

                {activeFeatureGroup && (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeFeatureGroup.category}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="rounded-2xl border border-zinc-200/80 bg-[#fafafa] p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between pb-2 border-b border-zinc-200/70">
                        <div className="flex items-center gap-2">
                          <FeatureCategoryIcon category={activeFeatureGroup.category} />
                          <span className="text-xs font-semibold text-[#1d1d1f]">
                            {activeFeatureGroup.category}
                          </span>
                        </div>
                        <span className="text-[11px] font-medium text-zinc-600">
                          {activeFeatureGroup.items.length} highlights
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-2">
                        {activeFeatureGroup.items.map((item) => (
                          <div
                            key={item}
                            className="flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 ring-1 ring-black/[0.04]"
                          >
                            <span className="w-5 h-5 rounded-md bg-zinc-100 flex items-center justify-center shrink-0">
                              <Check size={12} className="text-[#1d1d1f]" strokeWidth={2.25} />
                            </span>
                            <span className="text-[13px] font-medium text-zinc-800 leading-snug">
                              {item}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>
            )}

            {/* 8. Warranty & Service Coverage */}
            <div className="pt-6 border-t border-zinc-100 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-[#1d1d1f] tracking-tight">
                  Warranty &amp; Ownership
                </h2>
                <Link
                  href="/t-care"
                  className="text-xs font-medium text-zinc-600 hover:text-[#e30a1e] transition-colors"
                >
                  Learn more →
                </Link>
              </div>

              <div className="rounded-2xl border border-zinc-200/80 bg-[#fafafa] p-4 space-y-3 text-xs">
                <div>
                  <div className="font-semibold text-[#1d1d1f]">Standard Toyota Warranty</div>
                  <div className="text-zinc-600 mt-0.5">3 years / 1,00,000 km · Extendable up to 5 years via T-Care</div>
                </div>
                {isElectrified && (
                  <div className="pt-2.5 border-t border-zinc-200/70">
                    <div className="font-semibold text-[#1d1d1f]">
                      {isEVVehicle ? 'Traction Battery Warranty' : 'Hybrid Battery Warranty'}
                    </div>
                    <div className="text-zinc-600 mt-0.5">8 years / 1,60,000 km coverage included</div>
                  </div>
                )}
                <div className="pt-2.5 border-t border-zinc-200/70 flex items-center justify-between text-zinc-600">
                  <span>Toyota Q Service &amp; 24/7 Roadside Care</span>
                  <Link href="/service" className="font-medium text-[#1d1d1f] hover:text-[#e30a1e]">
                    Service →
                  </Link>
                </div>
              </div>
            </div>

            {/* 9. Kerala Showroom & Delivery Location */}
            {branches.length > 0 && (
              <div className="pt-6 border-t border-zinc-100 space-y-3">
                <h2 className="font-display text-base font-semibold text-[#1d1d1f] tracking-tight">
                  Delivery Showroom
                </h2>
                <p className="text-xs text-zinc-600">
                  Choose a Kerala showroom for test drives, documentation, and delivery.
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {branches.slice(0, 7).map((branch) => {
                    const active = selectedBranch?.id === branch.id;
                    const shortLabel = branch.name.replace(/^Nippon Toyota\s*[·–-]\s*/i, '');
                    return (
                      <button
                        key={branch.id}
                        type="button"
                        onClick={() => setSelectedBranchId(branch.id)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#18181b] text-white border-[#18181b]'
                            : 'bg-white text-zinc-700 border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        {shortLabel}
                      </button>
                    );
                  })}
                </div>

                {selectedBranch && (
                  <div className="rounded-xl bg-[#f6f6f8] p-3.5 text-xs space-y-1.5">
                    <div className="flex items-start gap-2 text-[#1d1d1f] font-medium">
                      <MapPin size={13} className="text-[#e30a1e] shrink-0 mt-0.5" />
                      <span>{selectedBranch.address}</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-600">
                      <Clock size={12} className="shrink-0" />
                      <span>{selectedBranch.timing}</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 10. Need More Information? Inline Callback */}
            <div className="pt-6 border-t border-zinc-100 space-y-3">
              <div>
                <h2 className="font-display text-base font-semibold text-[#1d1d1f] tracking-tight">
                  Need more information?
                </h2>
                <p className="text-xs text-zinc-600 mt-0.5">
                  Get a direct call from {selectedBranch?.city || 'Kochi'} about the {cleanTitle}.
                </p>
              </div>

              {callbackStatus === 'success' ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-2.5 text-xs text-emerald-900">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span>Request received. Our advisor will call you shortly about {cleanTitle}.</span>
                </div>
              ) : (
                <form onSubmit={handleInlineCallback} className="space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={callbackName}
                      onChange={(e) => setCallbackName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-xl bg-[#f6f6f8] focus:bg-white border border-transparent focus:border-zinc-300 px-3.5 py-2.5 text-xs text-[#1d1d1f] outline-none placeholder:text-zinc-500"
                    />
                    <div className="flex items-center rounded-xl bg-[#f6f6f8] focus-within:bg-white border border-transparent focus-within:border-zinc-300 px-3">
                      <span className="text-xs font-medium text-zinc-600 pr-2 border-r border-zinc-200 select-none">
                        +91
                      </span>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        value={callbackPhone}
                        onChange={(e) =>
                          setCallbackPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                        }
                        placeholder="Mobile number"
                        className="w-full bg-transparent py-2.5 pl-2 text-xs text-[#1d1d1f] outline-none placeholder:text-zinc-500"
                      />
                    </div>
                  </div>
                  <Button
                    type="submit"
                    variant="default"
                    size="default"
                    disabled={callbackStatus === 'submitting'}
                    className="w-full"
                  >
                    {callbackStatus === 'submitting' ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <>
                        <span>Request a Callback</span>
                        <ArrowRight size={13} />
                      </>
                    )}
                  </Button>
                  {callbackStatus === 'error' && (
                    <p className="text-xs text-[#e30a1e]">Please enter a valid name and 10-digit number.</p>
                  )}
                </form>
              )}
            </div>

            {/* 11. Disclaimer & Back Link */}
            <div className="pt-4 border-t border-zinc-100 space-y-3">
              <p className="text-xs text-zinc-600 leading-relaxed">
                {activeCar.disclaimer || 'Ex-showroom price, Kochi. Prices and specifications are subject to change.'}
              </p>
              <Link
                href="/#vehicles"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 hover:text-[#e30a1e] transition-colors"
              >
                <ArrowLeft size={13} />
                <span>Explore all Toyota models</span>
              </Link>
            </div>
          </div>

          {/* STICKY CONVERSION BAR: Live Price & CTA Always Visible While Scrolling */}
          <div className="sticky bottom-0 z-30 bg-white/95 backdrop-blur-xl border-t border-zinc-200/80 px-5 sm:px-8 lg:px-10 py-4 flex items-center justify-between gap-4 shadow-[0_-8px_24px_rgba(15,23,42,0.04)]">
            <div className="min-w-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${priceMode}-${displayedPrice}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="font-display text-2xl sm:text-[26px] font-semibold text-[#1d1d1f] tracking-tight tabular-nums truncate"
                >
                  {displayedPrice}
                </motion.div>
              </AnimatePresence>
              <div className="text-xs font-medium text-zinc-600 whitespace-nowrap">
                {priceMode === 'ex' ? 'Ex-Showroom' : 'Est. On-Road'}
                {estimatedEmiText ? ` · ${estimatedEmiText}` : ' · Kochi'}
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={() => openModal(activeCar.name, 'TEST_DRIVE')}
              className="shrink-0"
            >
              <span>Book Test Drive</span>
              <ArrowRight size={15} strokeWidth={1.75} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
