"use client";

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Layers } from 'lucide-react';
import { VehicleModel } from '@/lib/types/admin';
import { toast } from '@/lib/toast';
import { AdminButton, AdminPageHeader } from './AdminUI';

interface PricingManagerProps {
  initialVehicles: VehicleModel[];
}

function getFuelBadgeClass(fuel: string): string {
  const key = fuel.toLowerCase();
  if (key.includes('hybrid')) return 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25';
  if (key.includes('ev') || key.includes('electric')) return 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 border-cyan-500/25';
  if (key.includes('diesel')) return 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25';
  if (key.includes('cng')) return 'bg-teal-500/12 text-teal-700 dark:text-teal-300 border-teal-500/25';
  return 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25';
}

export default function PricingManager({
  initialVehicles,
}: PricingManagerProps) {
  const [vehicles, setVehicles] = useState<VehicleModel[]>(initialVehicles);
  const [expandedVehicleId, setExpandedVehicleId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleExShowroomChange = (id: string, val: string) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === id ? { ...v, exShowroomRange: val } : v))
    );
  };

  const handleVariantPriceChange = (vehicleId: string, variantIndex: number, newPrice: string) => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== vehicleId) return v;
        const nextVariants = [...v.variants];
        nextVariants[variantIndex] = { ...nextVariants[variantIndex], price: newPrice };
        return { ...v, variants: nextVariants };
      })
    );
  };

  const handleSaveVehicles = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/pricing', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'vehicles', vehicles }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save prices');
      toast.success('Prices saved');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const toggleExpanded = (id: string) => {
    setExpandedVehicleId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-4">
      <AdminPageHeader
        title="Pricing"
        actions={
          <AdminButton
            variant="success"
            onClick={handleSaveVehicles}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save'}
          </AdminButton>
        }
      />

      <div className="adm-surface rounded-2xl overflow-hidden">
        {/* Column Header */}
        <div className="hidden sm:grid sm:grid-cols-12 items-center gap-4 border-b border-[var(--adm-border)] bg-[var(--adm-surface-muted)] px-5 py-3 text-xs font-semibold text-[var(--adm-fg-subtle)]">
          <div className="col-span-5">Model</div>
          <div className="col-span-4">Ex-Showroom Range</div>
          <div className="col-span-3 text-right">Trims</div>
        </div>

        {/* Vehicle Rows */}
        <div className="divide-y divide-[var(--adm-border)]">
          {vehicles.map((v) => {
            const isExpanded = expandedVehicleId === v.id;
            const trimCount = v.variants.length;

            return (
              <div key={v.id} className="relative">
                {/* Active left accent bar */}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-0 bottom-0 w-1 bg-[#e30a1e] transition-opacity duration-200 ${
                    isExpanded ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                {/* Main Row */}
                <div
                  onClick={() => toggleExpanded(v.id)}
                  className={`grid grid-cols-1 sm:grid-cols-12 items-start sm:items-center gap-3 sm:gap-4 px-5 py-3.5 transition-colors duration-150 cursor-pointer select-none ${
                    isExpanded
                      ? 'bg-rose-500/[0.045]'
                      : 'hover:bg-[var(--adm-hover)]'
                  }`}
                >
                  {/* Model Name */}
                  <div className="sm:col-span-5 min-w-0">
                    <div className="font-semibold text-sm text-[var(--adm-fg)] truncate">
                      {v.name}
                    </div>
                  </div>

                  {/* Ex-Showroom Input */}
                  <div
                    className="sm:col-span-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="text"
                      value={v.exShowroomRange}
                      onChange={(e) => handleExShowroomChange(v.id, e.target.value)}
                      aria-label={`${v.name} Ex-Showroom Range`}
                      className="adm-input px-3 py-1.5 text-xs sm:text-sm font-medium w-full sm:w-56 tabular-nums"
                    />
                  </div>

                  {/* Colored Interactive Trims Pill */}
                  <div className="sm:col-span-3 flex sm:justify-end">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleExpanded(v.id);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer active:scale-[0.97] ${
                        isExpanded
                          ? 'bg-[#e30a1e] text-white border-[#e30a1e] shadow-xs'
                          : 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20 hover:bg-sky-500/18 hover:border-sky-500/35'
                      }`}
                    >
                      <Layers size={12} />
                      <span>
                        {trimCount} {trimCount === 1 ? 'trim' : 'trims'}
                      </span>
                      <motion.span
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="inline-flex"
                      >
                        <ChevronDown size={13} />
                      </motion.span>
                    </button>
                  </div>
                </div>

                {/* Buttery Animated Trim Drawer */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      key={`${v.id}-trims`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{
                        height: { duration: 0.22, ease: [0.22, 1, 0.36, 1] },
                        opacity: { duration: 0.16, ease: 'easeOut' },
                      }}
                      className="overflow-hidden bg-[var(--adm-surface-muted)]/85"
                    >
                      <div className="px-4 sm:px-6 py-4 border-t border-[var(--adm-border)]/70">
                        <div className="space-y-2">
                          {v.variants.map((variant, vIdx) => (
                            <motion.div
                              key={variant.id || vIdx}
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{
                                duration: 0.18,
                                delay: Math.min(vIdx * 0.02, 0.12),
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              className="adm-surface rounded-xl px-3.5 py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center border border-[var(--adm-border)] hover:border-sky-400/50 transition-colors duration-150"
                            >
                              <div className="sm:col-span-5 flex items-center gap-2.5 min-w-0">
                                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-rose-500/12 text-[11px] font-semibold text-[#e30a1e] tabular-nums">
                                  {vIdx + 1}
                                </span>
                                <span className="font-medium text-xs sm:text-sm text-[var(--adm-fg)] truncate">
                                  {variant.name}
                                </span>
                              </div>

                              <div className="sm:col-span-3 flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getFuelBadgeClass(variant.fuel)}`}
                                >
                                  {variant.fuel}
                                </span>
                                <span className="inline-flex items-center rounded-md border border-violet-500/20 bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-700 dark:text-violet-300">
                                  {variant.transmission}
                                </span>
                              </div>

                              <div className="sm:col-span-4 flex sm:justify-end">
                                <input
                                  type="text"
                                  value={variant.price}
                                  onChange={(e) => handleVariantPriceChange(v.id, vIdx, e.target.value)}
                                  aria-label={`${v.name} ${variant.name} price`}
                                  className="adm-input w-full sm:w-48 px-3 py-1.5 text-xs sm:text-sm font-medium tabular-nums"
                                />
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
