"use client";

import { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronDown, Check, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { fetchPublicStore, getCachedPublicStore } from '@/lib/publicStoreClient';
import {
  cars,
  INITIAL_SHOWCASE,
  formatVehicleTitle,
  getHeadlineMetrics,
  getSwatchStyle,
  mapStoreVehicle,
  parseBasePriceLakhs,
  type ShowcaseVehicle,
  type StoreVehiclePayload,
} from '@/data/showcaseCatalog';

export { cars };

const BODY_FILTERS = [
  { id: 'all', label: 'All Models' },
  { id: 'suv', label: 'SUVs' },
  { id: 'mpv', label: 'MPVs' },
  { id: 'hybrid', label: 'Strong Hybrid' },
  { id: 'cars', label: 'Hatchback & Sedan' },
  { id: '4x4', label: '4x4 Capable' },
  { id: 'ev', label: 'Electric (EV)' },
];

const FUEL_FILTERS = ['Petrol', 'Diesel', 'Hybrid', 'CNG', 'Electric'];
const TRANSMISSION_FILTERS = ['Automatic', 'Manual'];

type SortMode = 'featured' | 'price-asc' | 'price-desc';

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'featured', label: 'Featured Order' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
];

function matchesBodyFilter(car: ShowcaseVehicle, filterId: string): boolean {
  if (filterId === 'all') return true;
  if (filterId === '4x4') {
    const has4x4Spec = car.specs.some((s) => /4x4|awd/i.test(s.value));
    const has4x4Var = car.variants.some((v) => /4wd|4x4|awd/i.test(v.name));
    return car.category.includes('4x4') || has4x4Spec || has4x4Var;
  }
  return car.category.some((c) => c.toLowerCase() === filterId);
}

function matchesFuelFilters(car: ShowcaseVehicle, selectedFuels: string[]): boolean {
  if (selectedFuels.length === 0) return true;
  return selectedFuels.some((fuel) =>
    car.variants.some((v) => {
      const f = v.fuel.toLowerCase();
      if (fuel === 'Hybrid') return f.includes('hybrid');
      if (fuel === 'Petrol') return f.includes('petrol') && !f.includes('hybrid');
      return f.includes(fuel.toLowerCase());
    })
  );
}

function matchesTransmissionFilters(car: ShowcaseVehicle, selectedTrans: string[]): boolean {
  if (selectedTrans.length === 0) return true;
  return selectedTrans.some((t) =>
    car.variants.some((v) => {
      const tr = v.transmission.toLowerCase();
      if (t === 'Automatic') return /at|amt|cvt|e-cvt|single speed/i.test(tr);
      return /\bmt\b/i.test(tr);
    })
  );
}

export default function Vehicles({
  initialVehicles,
  initialHeading,
}: {
  initialVehicles?: StoreVehiclePayload[];
  initialHeading?: string;
}) {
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
  const [lineupHeading, setLineupHeading] = useState<string>(
    () => initialHeading ?? getCachedPublicStore()?.siteContent?.lineup?.heading ?? 'Model Lineup'
  );
  const [bodyFilter, setBodyFilter] = useState<string>('all');
  const [fuelFilters, setFuelFilters] = useState<string[]>([]);
  const [transFilters, setTransFilters] = useState<string[]>([]);
  const [priceMode, setPriceMode] = useState<'ex' | 'onroad'>('ex');
  const [sortMode, setSortMode] = useState<SortMode>('featured');
  const [sortMenuOpen, setSortMenuOpen] = useState<boolean>(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);
  const sortMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sortMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target as Node)) {
        setSortMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSortMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [sortMenuOpen]);

  useEffect(() => {
    if (initialVehicles && initialVehicles.length > 0 && initialHeading) return;
    fetchPublicStore().then((data) => {
      if (data && Array.isArray(data.vehicles) && data.vehicles.length > 0) {
        const mapped = (data.vehicles as StoreVehiclePayload[]).map(mapStoreVehicle);
        setCarList(mapped);
      }
      if (data?.siteContent?.lineup?.heading) {
        setLineupHeading(data.siteContent.lineup.heading);
      }
    });
  }, [initialVehicles, initialHeading]);

  const toggleFuel = (fuel: string) => {
    setFuelFilters((prev) =>
      prev.includes(fuel) ? prev.filter((item) => item !== fuel) : [...prev, fuel]
    );
  };

  const toggleTrans = (trans: string) => {
    setTransFilters((prev) =>
      prev.includes(trans) ? prev.filter((item) => item !== trans) : [...prev, trans]
    );
  };

  const resetAllFilters = () => {
    setBodyFilter('all');
    setFuelFilters([]);
    setTransFilters([]);
    setSortMode('featured');
  };

  const hasActiveFilters =
    bodyFilter !== 'all' || fuelFilters.length > 0 || transFilters.length > 0;

  const activeFilterCount =
    (bodyFilter !== 'all' ? 1 : 0) + fuelFilters.length + transFilters.length;

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of BODY_FILTERS) {
      counts[item.id] = carList.filter((car) => matchesBodyFilter(car, item.id)).length;
    }
    return counts;
  }, [carList]);

  const filteredAndSortedCars = useMemo(() => {
    const filtered = carList.filter(
      (car) =>
        matchesBodyFilter(car, bodyFilter) &&
        matchesFuelFilters(car, fuelFilters) &&
        matchesTransmissionFilters(car, transFilters)
    );

    if (sortMode === 'featured') return filtered;

    return [...filtered].sort((a, b) => {
      const priceA = parseBasePriceLakhs(
        priceMode === 'onroad' ? a.onRoadKochiRange : a.exShowroomRange
      );
      const priceB = parseBasePriceLakhs(
        priceMode === 'onroad' ? b.onRoadKochiRange : b.exShowroomRange
      );
      return sortMode === 'price-asc' ? priceA - priceB : priceB - priceA;
    });
  }, [carList, bodyFilter, fuelFilters, transFilters, sortMode, priceMode]);

  return (
    <section id="vehicles" className="scroll-mt-20 bg-white text-[#1d1d1f] py-8 sm:py-10">
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Top Header Bar */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4 mb-5 border-b border-zinc-200/70">
          <div>
            <div className="flex items-baseline gap-3">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#1d1d1f]">
                {lineupHeading}
              </h2>
              <span className="text-xs sm:text-sm text-zinc-500 tabular-nums">
                {filteredAndSortedCars.length === carList.length
                  ? `${carList.length} models`
                  : `${filteredAndSortedCars.length} of ${carList.length} models`}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Framer Motion Shared-Layout Price Mode Tabs */}
            <SegmentedTabs
              layoutId="vehicles-price-mode"
              value={priceMode}
              onChange={setPriceMode}
              options={[
                { value: 'ex', label: 'Ex-Showroom' },
                { value: 'onroad', label: 'On-Road Kochi' },
              ]}
            />

            {/* Clean In-House Sort Dropdown */}
            <div className="relative" ref={sortMenuRef}>
              <button
                type="button"
                onClick={() => setSortMenuOpen((o) => !o)}
                aria-expanded={sortMenuOpen}
                className="inline-flex items-center gap-2 rounded-xl bg-[#f4f4f6] hover:bg-[#ececef] px-4 py-2 text-xs font-medium text-[#1d1d1f] transition-colors cursor-pointer"
              >
                <span>{SORT_OPTIONS.find((opt) => opt.value === sortMode)?.label}</span>
                <ChevronDown
                  size={14}
                  className={`text-zinc-700 transition-transform duration-200 ${
                    sortMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {sortMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-48 rounded-2xl bg-white p-1.5 shadow-[0_14px_38px_rgba(0,0,0,0.1)] ring-1 ring-black/[0.06] z-40"
                  >
                    {SORT_OPTIONS.map((opt) => {
                      const active = opt.value === sortMode;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setSortMode(opt.value);
                            setSortMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#f4f4f7] text-[#1d1d1f] font-medium'
                              : 'text-zinc-600 hover:bg-[#f8f8fa] hover:text-[#1d1d1f]'
                          }`}
                        >
                          <span>{opt.label}</span>
                          {active && <Check size={13} className="text-[#e30a1e]" />}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Filter Trigger */}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className={`lg:hidden inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                mobileFiltersOpen || activeFilterCount > 0
                  ? 'bg-[#18181b] text-white'
                  : 'bg-[#f4f4f6] text-[#1d1d1f]'
              }`}
            >
              <SlidersHorizontal size={13} />
              <span>{activeFilterCount > 0 ? `Filters (${activeFilterCount})` : 'Filters'}</span>
            </button>
          </div>
        </div>

        {/* Inventory Split: Modern Filter Panel + Responsive Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)] gap-6 items-start">
          {/* Left Filter Panel */}
          <aside
            className={`rounded-2xl bg-[#f7f7f9] border border-zinc-200/75 p-4 lg:sticky lg:top-20 space-y-5 ${
              mobileFiltersOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            {/* Body Category */}
            <div>
              <div className="flex items-center justify-between mb-2.5 px-1">
                <h3 className="text-xs font-semibold text-[#18181b]">Category</h3>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center gap-1 rounded-lg bg-white border border-zinc-200/90 px-2 py-0.5 text-[11px] font-medium text-zinc-700 hover:text-[#e30a1e] hover:border-zinc-300 transition-colors cursor-pointer"
                  >
                    <RotateCcw size={10} />
                    <span>Reset</span>
                  </button>
                )}
              </div>
              <div className="space-y-0.5">
                {BODY_FILTERS.map((item) => {
                  const active = bodyFilter === item.id;
                  const count = categoryCounts[item.id] ?? 0;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setBodyFilter(item.id)}
                      className={`relative z-10 w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[13px] transition-colors cursor-pointer select-none ${
                        active
                          ? 'text-[#18181b] font-semibold'
                          : 'text-zinc-600 hover:text-[#18181b] hover:bg-white/60'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="vehicles-category-pill"
                          transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                          className="absolute inset-0 -z-10 rounded-xl bg-white shadow-[0_1px_4px_rgba(15,23,42,0.08)] ring-1 ring-black/[0.04]"
                        />
                      )}
                      <span className="truncate">{item.label}</span>
                      <span
                        className={`text-[11px] tabular-nums px-1.5 py-0.5 rounded-md transition-colors ${
                          active
                            ? 'bg-[#f4f4f6] text-[#18181b] font-semibold'
                            : 'text-zinc-400'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Powertrain Multi-Select Chips */}
            <div className="pt-4 border-t border-zinc-200/70">
              <h3 className="text-xs font-semibold text-[#18181b] mb-2.5 px-1">Powertrain</h3>
              <div className="flex flex-wrap gap-1.5">
                {FUEL_FILTERS.map((fuel) => {
                  const checked = fuelFilters.includes(fuel);
                  return (
                    <button
                      key={fuel}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleFuel(fuel)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium border transition-all cursor-pointer select-none ${
                        checked
                          ? 'bg-[#18181b] text-white border-[#18181b] shadow-xs'
                          : 'bg-white text-zinc-700 border-zinc-200/90 hover:border-zinc-300 hover:text-[#18181b]'
                      }`}
                    >
                      {checked && <Check size={11} strokeWidth={2.5} />}
                      <span>{fuel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Transmission Multi-Select Segmented Pills */}
            <div className="pt-4 border-t border-zinc-200/70">
              <h3 className="text-xs font-semibold text-[#18181b] mb-2.5 px-1">Transmission</h3>
              <div className="grid grid-cols-2 gap-1.5">
                {TRANSMISSION_FILTERS.map((trans) => {
                  const checked = transFilters.includes(trans);
                  return (
                    <button
                      key={trans}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleTrans(trans)}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium border transition-all cursor-pointer select-none ${
                        checked
                          ? 'bg-[#18181b] text-white border-[#18181b] shadow-xs'
                          : 'bg-white text-zinc-700 border-zinc-200/90 hover:border-zinc-300 hover:text-[#18181b]'
                      }`}
                    >
                      {checked && <Check size={11} strokeWidth={2.5} />}
                      <span>{trans}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Right Responsive Vehicle Cards Grid */}
          <div>
            {filteredAndSortedCars.length === 0 ? (
              <Card className="rounded-3xl bg-[#f7f7f9] border-transparent p-12 text-center shadow-none">
                <p className="font-display text-base font-medium text-[#1d1d1f]">
                  No Toyota models match these filters.
                </p>
                <p className="text-sm text-zinc-700 mt-1">
                  Try clearing one or more filters to view the full Kerala lineup.
                </p>
                <Button
                  onClick={resetAllFilters}
                  size="sm"
                  className="mt-5"
                >
                  Clear All Filters
                </Button>
              </Card>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
              >
                <AnimatePresence mode="popLayout">
                  {filteredAndSortedCars.map((car) => {
                    const metrics = getHeadlineMetrics(car.specs).slice(0, 2);
                    const activePrice =
                      priceMode === 'onroad' ? car.onRoadKochiRange : car.exShowroomRange;

                    return (
                      <motion.div
                        key={car.id}
                        layout
                        initial={{ opacity: 0, scale: 0.97 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <Link href={`/vehicles/${car.id}`} className="block h-full">
                          <Card className="group h-full flex flex-col justify-between p-4 bg-white hover:bg-[#f6f6f8] border-zinc-200/80 hover:border-zinc-300 shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:shadow-[0_10px_24px_-10px_rgba(15,23,42,0.08)] transition-colors duration-200">
                            <div>
                              {/* Clean Car Image with corner badge (no blank spacer row) */}
                              <div className="relative w-full aspect-[16/10] bg-transparent mb-2">
                                {car.badge && (
                                  <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between gap-1.5 pointer-events-none">
                                    <Badge variant="accent">
                                      {formatVehicleTitle(car.badge)}
                                    </Badge>
                                  </div>
                                )}
                                <Image
                                  src={car.image}
                                  alt={car.fullName}
                                  fill
                                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 33vw, 25vw"
                                  className="object-contain p-1 pt-3"
                                />
                              </div>

                              {/* Paint Swatch Dots */}
                              {car.colors.length > 0 && (
                                <div className="flex items-center justify-center gap-1.5 mb-2.5">
                                  {car.colors.slice(0, 6).map((c) => (
                                    <span
                                      key={c.id}
                                      title={c.name}
                                      className="w-2.5 h-2.5 rounded-[3px] ring-1 ring-black/15"
                                      style={getSwatchStyle(c)}
                                    />
                                  ))}
                                </div>
                              )}

                              {/* Name & Price */}
                              <h3 className="font-display text-[15px] font-semibold text-[#1d1d1f] tracking-tight truncate">
                                {formatVehicleTitle(car.name)}
                              </h3>
                              <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                                <span className="font-sans text-[13px] font-medium text-[#1d1d1f] tabular-nums whitespace-nowrap">
                                  {activePrice}
                                </span>
                                <span className="text-[11px] text-zinc-500 whitespace-nowrap">
                                  {priceMode === 'onroad' ? 'On-Road' : 'Ex-Showroom'}
                                </span>
                              </div>
                            </div>

                            {/* Quick Specs & Open Detail Cue */}
                            <div className="mt-3 pt-2.5 border-t border-zinc-100 flex items-center justify-between gap-2 text-xs">
                              <span className="text-zinc-600 truncate">
                                {metrics.length > 0
                                  ? metrics.map((m) => m.value).join(' · ')
                                  : `${car.variants.length} trims`}
                              </span>
                              <span className="inline-flex items-center gap-1 font-medium text-[#1d1d1f] group-hover:text-[#e30a1e] transition-colors shrink-0">
                                <span>Explore</span>
                                <ArrowRight
                                  size={12}
                                  className="group-hover:translate-x-0.5 transition-transform"
                                />
                              </span>
                            </div>
                          </Card>
                        </Link>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
